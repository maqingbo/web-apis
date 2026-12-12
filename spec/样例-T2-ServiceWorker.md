# Service Worker（T2 专题档 · 样例）

<!-- spec/ 样例，演示 T2模板.md 填好后的效果；未进 docs/。结构=T1 七段地基（能力地图）+ 机制 / 决策 / 陷阱 / 性能四块加深；代码只服务于讲机制，不做"如何注册"的调用教程。 -->

Service Worker 是一段运行在**页面之外、独立线程**上的脚本，它注册到某个源与路径范围（scope）后，作为可被页面控制的"可编程网络代理"工作：拦截页面发出的请求、管理缓存、接收推送与后台事件。它解决的根本问题是——让 Web 应用在不依赖实时网络的前提下完成离线访问、资源预取与可控缓存，同时不阻塞主线程。正因为要"长期驻留并被浏览器随时唤醒 / 终止"，它的心智模型与生命周期比普通脚本复杂，值得单开专题。

> **类比**：像**写字楼的前台 / 物业**——不在你的工位上（独立线程），却代收代发整栋楼进出楼的东西（拦截请求、缓存），并且有自己的上下班时间，你叫不叫得动他由不得你（生命周期由浏览器调度）。注意他不是"永远在"：长期没人找，会被辞退（空闲即终止），下次要重新上岗。

## 一、能力地图（T1 地基）

| 领域 | 接口 |
| --- | --- |
| 注册与控制 | `navigator.serviceWorker.register()`、`ServiceWorkerContainer`、`ServiceWorkerRegistration`、`ServiceWorkerGlobalScope` |
| 事件拦截 | `fetch` 事件与 `FetchEvent.respondWith()`、`install` / `activate`、`waitUntil()` |
| 缓存 | `CacheStorage`（`caches`）、`Cache`（正文在数据存储与缓存组） |
| 客户端控制 | `Clients` API、`WindowClient.focus()`、`clients.claim()` |
| 后台 | Push、Background Sync、Periodic Background Sync（见并发·后台组） |

- **宿主作用域**：仅 Service Worker 全局；页面主线程只能通过 `navigator.serviceWorker` 这个注册 / 通信句柄操作，不能直接执行 SW 代码。所有服务端运行时均无 Service Worker（它本质是浏览器概念）。
- **异步与取消**：全异步，事件驱动；SW 空闲即被终止，需要延长生命周期的异步任务必须交给 `event.waitUntil()`。
- **安全前提**：强制安全上下文（HTTPS 或 localhost），且默认只能控制注册 URL 所在目录及其下的范围。
- **生命周期**：见下方"心智模型"——install → activate → 空闲 → 终止 → 再唤醒，不由应用掌控。

## 二、心智模型与底层机制

把 Service Worker 想成**浏览器里的一个可编程代理进程**，抓住三条：

1. **它是"另一个进程"，不是页面的一个模块**。SW 与页面（被控客户端）通过消息（`postMessage`）通信，无法直接读写页面 DOM，也不共享主线程。
2. **生命周期由浏览器调度，不由你掌控**。SW 在需要时启动、空闲即被杀掉，几秒到几十秒都可能被终止——这决定了"不能在里面放常驻内存状态"。
3. **它插在请求与网络之间**。每次受控请求先经过 SW 的 `fetch` 事件，你可 `respondWith()` 返回缓存、改写、或放行走网络。这条"拦截链"是离线、缓存策略、A/B 注入等能力的共同底座。

```js
// 说明生命周期：install 预缓存，activate 清旧版本——缓存键带版本号是关键
self.addEventListener('install', (e) => {
  e.waitUntil(                       // 未完成前别终止 SW，交给 waitUntil 延长寿命
    caches.open('v1').then((c) => c.addAll(PRECACHE))
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== 'v1').map((k) => caches.delete(k)))
    )
  );
});
```

## 三、关键机制逐段拆解

### 1. 更新为什么"要刷两次"
浏览器每 ~24h 按字节比对检查 SW 脚本。发现新 SW 时它会先 `install`，然后进入 **waiting** 状态，**不会接管当前已打开的页面**——只要旧 SW 还控制着某个标签页，新 SW 就一直等着。这导致"第一次刷新加载了缓存、第二次才看到新版本"的经典现象。要即时接管必须显式两步：新 SW 在 `install` 里 `self.skipWaiting()`，在 `activate` 里 `clients.claim()` 认领现有客户端。是否这么做要权衡——强行接管可能让"刚加载一半、页面 JS 已按旧缓存版本运行"的客户端与后端不一致。

### 2. `waitUntil` 决定"谁替你把活干完"
SW 事件处理函数返回后，浏览器认为可以结束这次唤醒并可能立即终止进程。任何异步副作用（写缓存、发送遥测）若不包进 `event.waitUntil(promise)`，可能在完成前被杀。这是"缓存偶发没写进去""后台同步丢失"的根因。

### 3. 响应拦截与降级链
`event.respondWith(promise)` 提供响应，典型是一条**带回退的策略链**：先 `cache.match` → 命中返回；未命中走 `fetch` 并顺手回写缓存 → 网络也失败时返回离线回退页。对导航请求（`request.mode === 'navigate'`）应单独处理，否则 SPA 深层路由刷新会 404。

### 4. scope 与"谁控制谁"
注册 URL 的目录即默认最大作用域；`/app/sw.js` 只能控制 `/app/*`。SW 一旦激活会接管其范围内的所有客户端导航；卸载要 `registration.unregister()` 并清缓存，否则残留 SW 会继续拦截，是"页面突然用了过期资源"的常见来源。

## 四、决策与选型

| 需求 | 选择 | 理由 |
| --- | --- | --- |
| 纯 HTTP 强缓存够用、无离线要求 | 不引入 SW | SW 有生命周期复杂度与"难清干净"的风险 |
| 离线可用 / 可控缓存策略 / 推送 | Service Worker | 唯一能在网络层可编程拦截并缓存的原生手段 |
| 只想给静态资源配缓存策略、不想写 SW 细节 | Workbox（官方库，见下） | 封装路由与常见缓存策略、背景同步 |
| 一次性预取资源、不需要长期代理 | `<link rel=preload>` / 资源提示 | 不驻留、无接管风险 |

## 五、常见陷阱与排错

- **更新延迟**：见机制 1，别用"刷两次"当预期行为；需要即时生效就 `skipWaiting()` + `clients.claim()`，并评估版本错配风险。
- **缓存无限增长**：`addAll` / 回写不清旧条目会吃满配额；按版本号命名 cache、`activate` 时删旧，是默认约定。
- **忘 `waitUntil`**：后台任务被杀、缓存偶发缺失。
- **拦截了不该拦的**：第三方 API、非幂等 POST 被误缓存会出错；对 `request.method`、URL 域名做白名单。
- **调试错觉**：DevTools 的 "Update on reload" / "Bypass for network" 会掩盖真实的更新行为，验证发布流程时务必关掉再测。
- **残留 SW**：卸载只 `unregister` 不清 `caches`，或换域名 / 换路径后旧 SW 仍在拦截。

## 六、性能与资源

- **冷启动**：被终止的 SW 首次唤醒有启动延迟，导航关键路径要能容忍或预热。
- **不在 SW 放常驻内存**：进程随时被杀，跨事件状态要落到 Cache API / IndexedDB。
- **配额**：受存储配额约束，大资源走流式（`ReadableStream` body 缓存见 Cache API 正文）而非整块常驻。
- **可观测**：结合 Navigation / Resource Timing 判断 SW 是加速还是给首屏加了代理开销。

## 生态

- **Workbox**（Google 官方）：封装路由匹配与 `StaleWhileRevalidate` / `CacheFirst` 等策略、Precaching、Background Sync，适合不想手写 `install/activate/fetch` 细节的场景。属"封装 Service Worker 这一原生 API"的库，故列出。

## 延伸阅读

- 规范：Service Workers API（W3C）。
- MDN：`ServiceWorkerGlobalScope`、`FetchEvent`、`clients.claim()` / `skipWaiting()`。
- 站内相关：Cache API（正文在数据存储与缓存）、Push / Background Sync（并发·后台组）、`ReadableStream`（基础与数据模型）。

---

<!-- 自检（定稿删除）：
- [x] 第一块 T1 七段已覆盖；机制/决策/陷阱/性能为 T2 增量
- [x] 代码只在讲生命周期/机制处出现，无"如何注册"教程段
- [x] 重复 API（Cache/Streams/Push）跳转他组正文之家，未重复展开
- [x] 生态仅 Workbox 一个、标注为非原生、未升格独立页
-->

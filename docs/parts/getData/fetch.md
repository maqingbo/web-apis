---
tier: T2
---

# Fetch

在 Fetch 之前，网页发异步请求只有 XHR 一条路：手动管理 `readyState` 状态机、回调嵌套难以 Promise 化、响应只能整块读进内存，而且"页面发请求"和"Service Worker 拦截请求"是两套完全不同的接口——想给 Web 做离线和统一缓存，就没有一个能把请求抽象成一等对象的底座。

**Fetch Standard**（WHATWG，2015 年前后落地）就是为了这个空档：把"发请求"抽象成 `Request` / `Response` 一等对象、返回 Promise、响应体是一条流，并把同一套语义同时暴露给 Service Worker 的 `fetch` 事件。从那以后，"发请求"和"拦截请求"用同一套接口；Streams、`AbortController`、Cache API 的地位，也都是围绕它确立的。它是今天 Web 网络层的事实标准。

**今天你通常会在这些地方用到它：**

- **调 API 拿 JSON / 提交表单**：绝大多数前端请求的默认选择。
- **上传下载**：`FormData` / `Blob` 请求体，或流式下载大响应。
- **取消与超时**：配合 `AbortSignal` 做竞态控制和限时请求。
- **离线与缓存**：Service Worker 的 `fetch` 事件 + Cache API（见并发组）。
- **请求封装**：axios / ky 一类库的底层（封装的还是这套）。

> **类比**：像**点外卖**——`fetch(url, options)` 是**下单**，返回的 Promise 是**接单小票**（一下单就给你，不代表做好了），`Response` 是**配送信息 + 那袋外卖**（headers 先到，等于看到配送状态；`body` 是里面的餐），`AbortSignal` 是**凭单退单**（配送途中也能取消）。注意小票 ≠ 送达：Promise resolve 只说明"请求已发出、响应头已到"，`404 / 500` 这种"做错了菜"不会让小票作废——得自己看 `response.ok`。

## 一、能力地图

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 发起 | `fetch(input, init?)` | 发请求，返回 Promise（headers 到达即 resolve） |
| 请求对象 | `Request`、`.method` `.url` `.headers` `.body` `.mode` `.credentials` `.cache` `.redirect` `.signal` | 描述一次请求的全部选项；可复用、可转移给 SW |
| 响应对象 | `Response`、`.ok` `.status` `.headers` `.body`、`.json()` `.text()` `.blob()` `.arrayBuffer()` | 状态与响应体；body 是只能消费一次的流 |
| 头部 | `Headers`、`.get()` `.set()` `.append()` `.has()` | 读写请求 / 响应头 |
| 取消 | `AbortController` / `AbortSignal`（见[取消操作](/parts/fundamentals/abort)） | 取消请求或已开始的下载 |

> 完整用法见 [MDN fetch](https://developer.mozilla.org/zh-CN/docs/Web/API/fetch)。

- **宿主作用域**：Window、Dedicated / Shared / Service Worker 全可用（SW 里**只有 fetch、没有 XHR**）；Node / Deno / Bun / workerd 均原生实现，是 WinterTC 对齐核心。
- **异步与取消**：Promise + 流；取消用 `AbortSignal`，超时可用 `AbortSignal.timeout()`。
- **安全与策略边界**：受同源策略与 CORS 约束（跨源需响应头放行，复杂请求先发预检）；`credentials` 控制是否带 Cookie；混合内容要求 HTTPS。
- **生命周期与释放**：`Response.body` 只能读一次，读完即锁定；signal 是一次性的；长驻连接（SSE）注意连接数。

## 二、心智模型与底层机制

延续"点外卖"这一个喻，抓三条，后文机制都由它推出：

1. **一次请求分两段**：`Promise` 在**响应头到达**时就 resolve（小票到了 ≠ 餐到了），响应体 `body` 是一条独立的 `ReadableStream`，等你自己消费。这解释了为什么 `fetch` 不该把 `404/500` 当"异常"——HTTP 协议层面请求是**成功送达**了的。
2. **`Request` / `Response` 是同构的一等对象**：页面发出的 `Request` 和 SW 里收到的 `fetch` 事件携带的 `Request` 是同一类型，`Response` 同理。两端共用一套语义，这正是 SW 能"接管网络"的前提。
3. **餐只能取一次**：`body` 是流，消费一次后 `bodyUsed` 变 true，再读就抛错；想多读要么 `clone()`（要缓冲代价），要么读一次存下来。

## 三、关键机制逐段拆解

### 1. `404 / 500` 不会 reject（第一大坑）
`fetch` 只在网络层失败（断网、DNS、被 CORS 拦截）时 reject（`TypeError`）；HTTP 错误状态码照样 resolve。判断成败要自查：

```js
// 机制：两段式完成——先看 headers，再消费 body
const res = await fetch('/api/user');
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const data = await res.json();   // body 也可能解析失败（非 JSON），这里才是第二个可能抛错点
```

### 2. body 只能读一次
`res.json()` / `text()` / `blob()` 都是对 `body` 这条流的消费。需要"先记录再解析""日志和业务各读一份"时用 `res.clone()`，代价是整份缓冲；多数情况读一次存变量更划算。

### 3. 取消贯穿请求与响应
把 `AbortController.signal` 传进 `init`，`abort()` 后：请求阶段直接 reject（`AbortError`）；**已经开始的下载也会中断**。用 `AbortSignal.timeout(ms)` 一行做超时；搜索框竞态就是"新请求把旧请求 abort 掉"。

### 4. CORS：模式、预检与 credentials
默认 `mode: 'cors'`。**简单请求**（GET / POST、白名单头）直接发；带自定义头、`Content-Type: application/json` 等会先发 **OPTIONS 预检**，服务端要回 `Access-Control-Allow-*`。`credentials` 默认 `'same-origin'`——跨域要带 Cookie 需 `'include'`，且服务端不能回 `*`。`mode: 'no-cors'` 只能得到 **opaque response**（`status` 为 0、body 不可读），别拿它当"绕过 CORS"的手段。

### 5. `cache` / `redirect` / `keepalive` 这些开关
`cache` 控制 HTTP 缓存策略（`no-store` / `reload` / `force-cache` / `only-if-cached`）；`redirect: 'manual'` 可拿到 opaque redirect 自行处理跳转；`keepalive: true` 允许页面卸载后请求继续发出——这是 [Beacon](/parts/getData/) 同款能力的 fetch 版（机制，见网络组概览）。

### 6. SW 拦截链（简述）
受控页面的请求先经过 Service Worker 的 `fetch` 事件，可用 `respondWith()` 回缓存或改写响应——离线、缓存策略都建立在这条链上，机制详解在[并发、后台与推送](/parts/workers/)。

## 四、决策与选型

| 场景 | 选择 | 理由 |
| --- | --- | --- |
| 普通 API 请求 / 提交表单 | Fetch | Promise、语义清晰、SW 可拦截 |
| 需要**上传**进度 | [XMLHttpRequest](/parts/getData/XHR) | `xhr.upload.onprogress` 是唯一现成方案 |
| 服务端持续单向推文本 | [SSE](/parts/getData/sse) | 自动重连、纯 HTTP |
| 双向实时消息 | [WebSocket](/parts/getData/websocket) | 全双工、二进制 |
| 页面卸载时上报 | `keepalive` 或 Beacon | 卸载后仍能发出 |
| 需要流式读大响应 | Fetch + [Streams](/parts/fundamentals/streams) | `res.body` 就是流 |

## 五、常见陷阱与排错

- **忘查 `res.ok`**：接口 500 了代码还走"成功"分支。
- **竞态不取消**：旧请求后返回覆盖新结果——每次新请求 `abort()` 旧的。
- **重复读 body**：`bodyUsed` 后再 `json()` 抛错；要复用先 `clone()`。
- **以为默认带 Cookie**：跨域必须 `credentials: 'include'` 且服务端配合。
- **JSON 双重失败**：状态对但 body 不是合法 JSON，`res.json()` 也会抛——要 catch。
- **`no-cors` 幻觉**：opaque response `status===0`、body 读不了，不是"请求成功"。
- **GET/HEAD 带 body**：规范禁止，直接抛 `TypeError`。

## 六、性能与资源

- **连接复用**：HTTP/1.1 同域约 6 条并发连接（长连接如 SSE 会占满），HTTP/2+ 多路复用缓解。
- **预热**：对已知第三方 API 用 `preconnect` / `dns-prefetch`（资源提示，机制）提前建连。
- **大响应走流**：`res.body` 分块处理，别先 `arrayBuffer()` 把几百 MB 驻进内存；下载进度也靠流计数。
- **可观测**：Resource Timing 可看请求各阶段耗时，判断是网络慢还是处理慢。

## 生态与常见上层库

裸写 fetch 的重复样板（错误检查、重试、超时、鉴权头）催生了封装层：

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| axios | 封装 XHR 起家，新版本兼容 fetch；拦截器、全局配置 | 要拦截器 / 统一错误处理 / 全局配置 |
| ky | 轻量 fetch 封装，带重试 / 钩子 | 在意体积、想保持 fetch 语义 |
| ofetch | Nuxt 系的 fetch 封装，自动 JSON / 重试 | Nuxt 生态或要开箱即用的默认行为 |

> 都是"封装 Fetch 这层原生 API"的库，不占独立正文页。

## 延伸阅读

- 规范：Fetch Standard（WHATWG）。
- MDN：`fetch()`、`Request`、`Response`、`Headers`、Using Fetch、CORS。
- 站内相关：[Streams](/parts/fundamentals/streams)（`res.body` 的读写机制）、[取消操作](/parts/fundamentals/abort)（signal 语义）、[XMLHttpRequest](/parts/getData/XHR)（上传进度与存量兼容）、[并发、后台与推送](/parts/workers/)（SW 拦截与离线缓存）。

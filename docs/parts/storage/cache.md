---
tier: T1
---

# Cache API

HTTP 缓存（`Cache-Control`、ETag）已经存在了几十年，但它是**浏览器自动**的：命中与否、何时过期，代码说了不算。Service Worker 出现后需要一个前提能力——把请求和响应**作为对象存下来、由代码决定怎么用**，否则"离线""自定义缓存策略"都无从谈起。

**Cache API**（Service Worker 规范的一部分，2015 年前后随 SW 落地）就是这个可编程仓库：以**具名缓存**为单位，把 `Request` → `Response` 成对存入，用 `match()` 按请求取回。它和 Service Worker 的 `fetch` 事件配合，才有了"先缓存、未命中走网络、失败回离线页"这类策略。没有 SW 的拦截，这份缓存其实没有用武之地——所以两者总是成对出现（SW 机制详见[并发、后台与推送](/parts/workers/)）。

**今天你通常会在这些地方用到它：**

- **预缓存静态资源**：SW 安装阶段把壳资源存入，实现离线打开。
- **运行时缓存策略**：cache-first、stale-while-revalidate 等由代码实现。
- **离线回退页**：导航失败时返回预存的页面。
- **API 响应缓存**：按 URL + 参数粒度缓存接口结果。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 仓库入口 | 全局 `caches`（`CacheStorage`）、`caches.open(name)` | 打开或创建一个具名缓存 |
| 存取 | `cache.match(request)`、`cache.put(request, response)`、`cache.add()/addAll()`、`cache.delete()`、`cache.keys()` | 按 Request 匹配取 Response，成对存删 |
| 全局管理 | `caches.keys()`、`caches.delete(name)`、`caches.match()` | 列出 / 删除版本化缓存；全局匹配 |

> 完整用法见 [MDN Cache](https://developer.mozilla.org/zh-CN/docs/Web/API/Cache)。响应体的流式限制见 [Streams](/parts/fundamentals/streams)。

## 宿主作用域

- **Window**：`caches` 在安全上下文下可用（不必有 SW 也能存，但通常没意义）。
- **Worker**：可用；**Service Worker 是主战场**——安装期预缓存、fetch 事件期取缓都在这里。
- **服务端运行时**：Cloudflare workerd 提供仿制的 Cache API，其余运行时无（它是浏览器存储概念）。

## 异步与取消

全 Promise：`open / match / put / delete` 都是异步。`put` 与部分操作可接收 `AbortSignal` 取消。`put` 时 Response 必须未被消费过——body 流只能读一次。

## 安全与权限边界

- **仅同源可存取**；跨源响应可以存（受 CORS 拦的会存成 opaque，读不了 body）。
- **安全上下文**：`caches` 只在 HTTPS（或 localhost）下存在。
- 配额走[配额与持久化 Storage API](/parts/storage/)，超限按 LRU 逐源回收。

## 生命周期与资源释放

**条目永不自动过期**——这是它和 HTTP 缓存最大的区别。默认约定是**版本化命名**：缓存名带版本号（`v1`），SW 升级时在 `activate` 阶段删掉旧版本（`caches.delete`），否则旧资源永远堆着、吃满配额。

## 选型边界与兼容性

- **缓存网络请求 / 离线**：Cache API + Service Worker。
- **只想要标准 HTTP 缓存行为**：别写代码，配 `Cache-Control` 头。
- **结构化业务数据**：[IndexedDB](/parts/storage/indexDB)。
- **少量字符串配置**：[Web Storage](/parts/storage/webStorage)。
- **兼容性**：现代浏览器全支持；非 HTTPS 下不存在。

---
tier: T1
---

# 服务端推送（SSE / EventSource）

HTTP 天生是"一问一答"：客户端不问，服务端就没法主动说话。可很多页面要的是**服务端有新东西就立刻推下来**——通知、股价、日志、任务进度。早年只能让客户端不停轮询（polling），延迟高、连接和带宽浪费严重；改成"挂着请求等服务端有数据再回"的长轮询，也只是缓解。

**Server-Sent Events（SSE）** 用一个普通 HTTP 响应解决了"服务端单向持续推送"：连接保持打开，服务端以 `text/event-stream` 格式一条条写事件，浏览器端的 `EventSource` 负责解析成事件、断线后**自动重连**。它不需要像 WebSocket 那样升级协议、仍是纯 HTTP，所以实现和穿透都更轻。

**今天你通常会在这些地方用到它：**

- **实时通知 / 消息提醒**：站内信、系统公告推送到页面。
- **大模型流式输出**：ChatGPT 类逐 token 吐字，很多就是走 SSE。
- **进度与状态流**：构建日志、上传/批处理进度、监控指标。
- **行情 / 比分**：只下行、更新频繁的推送。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 建立连接 | `new EventSource(url, { withCredentials })` | 打开一条 SSE 长连接 |
| 接收事件 | `.onmessage`、`addEventListener('自定义事件名', …)`、`MessageEvent.data` | 收服务端推来的默认或命名事件 |
| 状态与重连 | `.readyState`（`CONNECTING/OPEN/CLOSED`）、`.close()` | 断线自动重连（带 `Last-Event-ID` 续传）；不用了要 close |

> 完整用法见 [MDN EventSource](https://developer.mozilla.org/zh-CN/docs/Web/API/EventSource)。

## 宿主作用域

- **Window**：可用。
- **Worker**：Dedicated / Shared / Service Worker 中大多可用。
- **服务端运行时**：这里指的是**客户端** `EventSource`；Deno / Bun / workerd 已提供客户端实现，Node 需第三方或版本支持，以目标运行时为准。

## 异步与取消

事件驱动：收到事件触发回调。`EventSource` **不接受 `AbortSignal`**，终止只能 `close()`。服务端可给事件带 `id`，浏览器重连时自动用 `Last-Event-ID` 请求续传。

## 安全与权限边界

默认同源；跨源需服务端返回 CORS 头，且 `withCredentials: true` 配合 Cookie。生产务必走 HTTPS（HTTP 会触发混合内容/被降级）。只传 **UTF-8 文本**，不支持二进制。

## 生命周期与资源释放

连接是长驻的，**不用了必须 `close()`**。HTTP/1.1 下同一域名并发连接有限（约 6 条），多个 SSE 很容易把连接占满——HTTP/2 起多路复用缓解了这点。

## 选型边界与兼容性

- **服务端单向持续推、且是文本**：SSE 最简单（自动重连、纯 HTTP）。
- **需要双向、或传二进制**：用 [WebSocket](/parts/getData/websocket)。
- **只是拿一次性结果**：普通 `fetch` 就够，别开长连接。
- **兼容性**：现代浏览器普遍支持（IE 不支持）；服务端运行时看具体实现。

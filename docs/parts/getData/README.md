---
tier: T0
---

# 网络与数据传输

浏览器提供多种网络能力。它们的差异不仅是调用方式，还包括连接模型、数据流方向、缓存策略、跨源限制、取消方式和支持的执行环境。

## API 地图

| 场景 | 正文 | 主要接口与 API |
| --- | --- | --- |
| 传统 HTTP 请求 | [XMLHttpRequest](/parts/getData/XHR) | `XMLHttpRequest`、`ProgressEvent` |
| HTTP 请求 | [Fetch](/parts/getData/fetch) | `fetch()`、`Request`、`Response`、`Headers` |
| 请求体与表单 | 机制（并入 Fetch / XHR 讲） | `FormData`、`URLSearchParams`、Blob、ArrayBuffer |
| 服务端单向推送 | [SSE（服务端推送）](/parts/getData/sse) | Server-Sent Events、`EventSource` |
| 双向长连接 | [WebSocket](/parts/getData/websocket) | `WebSocket` |
| 低延迟多路传输 | [WebTransport](/parts/getData/webtransport) | HTTP/3 双向 / 单向流与数据报 |
| 流式传输 | [Streams](/parts/fundamentals/streams)（正文在基础组） | `ReadableStream`、`WritableStream`、`TransformStream` |
| 页面退出时发送 | 机制（见 Fetch 页的 keepalive 与 Beacon） | `navigator.sendBeacon()` |
| 网络代理 | [并发、后台与推送](/parts/workers/) | Service Worker、`FetchEvent` |
| 连接状态 | 机制（`navigator.onLine`、Network Information API） | 仅粗粒度提示，不能替代真实请求检测 |
| 本机与内网访问 | [安全模型](/parts/security/) | Local Network Access 的请求约束 |

## 选择与边界

| 场景 | 选择 |
| --- | --- |
| 普通 HTTP 请求 | [Fetch](/parts/getData/fetch) |
| 流式读取响应 | Fetch + [Streams](/parts/fundamentals/streams) |
| 监控上传进度 | [XMLHttpRequest](/parts/getData/XHR) |
| 服务端单向推送 | [SSE](/parts/getData/sse) |
| 双向消息 | [WebSocket](/parts/getData/websocket) |
| 低延迟 / 可丢数据 / 多路流 | [WebTransport](/parts/getData/webtransport) |
| 页面卸载时发送少量数据 | Beacon（机制，见 Fetch 页） |

网络请求还会受到 URL、HTTP、缓存、Cookie、同源策略和 CORS 的共同影响。Fetch 成功完成只表示收到了 HTTP 响应；`404`、`500` 等状态通常不会让 Promise 自动变为 rejected（详见 Fetch 页的机制拆解）。

## 深入

- [API 总索引](/parts/map/api-index)：全站归属与正文位置
- [数据存储与缓存](/parts/storage/)：Cache API 与 HTTP 缓存的对照
- [安全模型](/parts/security/)：同源策略、CORS、权限与请求约束

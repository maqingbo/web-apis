---
tier: T1
---

# WebSocket

轮询和 SSE 都绕不开一个限制：HTTP 的"请求—响应"模型里，服务端很难真正主动、双向地实时说话。协同、聊天、在线游戏这类场景，要的是**客户端和服务端随时双向、低延迟互发**，而不是一方等另一方来问。

**WebSocket** 解决的就是这个。浏览器和服务器先用一次 HTTP `Upgrade` 握手把连接"升级"成 WebSocket 协议（`ws://` / `wss://`，RFC 6455），之后这条 TCP 连接变成**全双工**：双方随时互发帧，不再带 HTTP 的请求头开销，还支持文本和二进制。

**今天你通常会在这些地方用到它：**

- **即时通讯 / 聊天**：消息双向实时到达。
- **协同编辑**：光标、增量操作（OT/CRDT）在多端同步。
- **在线游戏 / 实时状态**：位置、动作的低延迟同步。
- **行情与交易推送 + 下单**：既要服务端推、也要客户端频繁上行。
- **远程终端、实时仪表盘、语音信令**。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 连接 | `new WebSocket(url, protocols?)`、`.readyState`（`CONNECTING/OPEN/CLOSING/CLOSED`） | 建立并跟踪一条全双工连接 |
| 收发 | `.send(data)`、`.onmessage`、`MessageEvent.data` | 双向发消息，支持字符串与 `ArrayBuffer`/`Blob` 二进制 |
| 关闭与事件 | `.close(code, reason)`、`.onopen` / `.onclose` / `.onerror` | 优雅关闭、连接/错误生命周期 |

> 完整用法见 [MDN WebSocket](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket)。

## 宿主作用域

- **Window**：可用。
- **Worker**：可用。
- **服务端运行时**：Node / Deno / Bun / workerd 都提供 `WebSocket` **客户端**；但要"接受连接"的服务端得你自己起（如 Node 的 `ws`）。注意：**浏览器 API 只是客户端**，服务器端不是它管的。

## 异步与取消

事件驱动：`send()` 把消息排队，来消息触发 `onmessage`。**没有 `AbortSignal`**，终止靠 `close()`。协议层的 ping/pong 心跳浏览器不暴露，需你在应用层自己设计心跳与重连。

## 安全与权限边界

**关键坑：WebSocket 不受同源策略保护**——任意网页都能向任意 `ws://` 服务器发起握手。所以服务端必须校验握手请求的 `Origin`、并在协议之上做**鉴权**（把 token 放 URL 或首条消息），否则会遭未授权连接 / CSWSH 攻击。生产用 `wss://`。

## 生命周期与资源释放

长连接会占服务器与浏览器资源：页面关闭不一定触发优雅 `close`，要设计好心跳与超时、断线重连（含退避）、以及服务端的连接回收。不用的连接要显式 `close()`。

## 选型边界与兼容性

- **双向、实时、可带二进制**：WebSocket。
- **只需服务端单向推文本**：[SSE](/parts/getData/sse) 更简单、走普通 HTTP。
- **多路并行、要可丢的低延迟数据报、避免队头阻塞**：看 [WebTransport](/parts/getData/webtransport)。
- **兼容性**：全端现代浏览器支持；服务端各自实现。

## 生态与常见上层库

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| socket.io | 在 WebSocket 之上补房间、自动重连、降级轮询 | 需要房间 / 断线重连 / 兼容差网的实时应用 |

> 它是"封装 WebSocket 这一原生 API"的库，不占独立正文页。

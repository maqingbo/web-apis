---
tier: T1
---

# WebTransport

WebSocket 虽好，但它是**一条有序可靠的字节流**：底层 TCP 一旦丢包，后面的消息都得干等重传——"队头阻塞（head-of-line blocking）"。对实时游戏、音视频、遥测这类场景，有些数据**丢了就丢了、要的是快**，而且你希望多条消息各走各的、别互相拖。TCP 也带来建连往返（TLS+TCP 握手）的延迟。

**WebTransport** 把这套搬到 **HTTP/3 / QUIC**（跑在 UDP 上）之上，由 WICG / IETF 推进。QUIC 天生多路复用且无跨流队头阻塞，于是 WebTransport 能提供：多条独立的**双向流 / 单向流**（各自有序、互不阻塞）、**不可靠数据报**（低延迟、可丢）、以及 QUIC 的 **0-RTT 重连与连接迁移**。

**今天你通常会在这些地方用到它：**

- **实时多人游戏**：状态用数据报（可丢要快）、可靠部分用双向流。
- **低延迟音视频 / 信令**。
- **大文件分块流式传输**：多条流并行下载/上传。
- **实时遥测、IoT 数据上报**：允许丢包的持续小消息。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 连接 | `new WebTransport(url, options)`、`.ready`、`.closed` | 建立 / 跟踪一条 HTTP/3 连接 |
| 双向流 | `.createBidirectionalStream()`、`serverBiDi`、`WebTransportBidirectionalStream`（`.readable` / `.writable`） | 多条各自有序、互不阻塞的字节流（就是 Streams） |
| 单向流 | `.createUnidirectionalStream()`、`serverUniDi` | 服务端可主动开多条单向流推送 |
| 不可靠数据报 | `.sendDatagram(data)`、`.datagrams` | 低延迟、可丢弃的消息 |

> 完整用法见 [MDN WebTransport](https://developer.mozilla.org/zh-CN/docs/Web/API/WebTransport)。流的读写语义见 [Streams](/parts/fundamentals/streams)。

## 宿主作用域

- **Window**：Chromium 系较完整；Firefox / Safari 支持滞后，**目前仍属前沿**。
- **Worker**：部分运行时可发起。
- **服务端运行时**：基本**没有**——WebTransport 需要自建支持 HTTP/3(QUIC) 的服务端，浏览器 API 只是客户端。

## 异步与取消

建连、开流、`close()` 都是 Promise；读写用 Streams（异步 + 背压）。可 `abort` / `close` 关闭连接与各流。

## 安全与权限边界

必须 **HTTPS + HTTP/3**；服务器证书若自签需在页面侧 `serverCertificateHashes` 特殊放行（仅限开发）。跨源同 fetch 一样要做 CORS / Origin 校验。数据报不保证顺序与到达，要自己在上层处理序号/确认。

## 生命周期与资源释放

连接、每条双向/单向流、数据报队列都要显式 `close`，否则 QUIC 连接与各流泄漏。Streams 侧的 `releaseLock` 规则同样适用。

## 选型边界与兼容性

- **需要多条独立有序流、或可丢低延迟数据报、要绕开队头阻塞**：WebTransport。
- **只要一条可靠有序的双向通道、且要广覆盖**：现在仍优先 [WebSocket](/parts/getData/websocket)（支持面成熟）。
- **只服务端单向推文本**：[SSE](/parts/getData/sse)。
- **兼容性**：**较新、支持窄**，务必 `if ('WebTransport' in window)` 做特性检测，并给 WebSocket / 轮询留回退。

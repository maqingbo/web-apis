---
tier: T1
---

# 文本与编码

JS 字符串内部是 UTF-16，可网络、文件、加密、Wasm 传的都是**字节**。在 `TextEncoder`/`TextDecoder` 出现前，这一步全靠 `escape`/`unescape`、手工拼字节或第三方库硬凑 UTF-8——既容易乱码，又会把一个多字节字符从中间切坏。缺的是一个标准化的"字符串 ↔ 字节"层。

WHATWG 的 **Encoding Standard**（约 2012）带来 `TextEncoder` / `TextDecoder`，统一 UTF-8 及多种标签，并支持流式模式安全应对跨块的多字节字符；`TextEncoderStream` / `TextDecoderStream` 又让它能直接接进 Streams 管道。`atob` / `btoa` 是更早的 Base64 工具，但只认单字节（Latin1）。

**今天你通常会在这些地方用到它：**

- **发送文本**：`fetch`/WebSocket 传文本前 `TextEncoder` 成字节；Web Crypto 输入也要 `Uint8Array`。
- **解码响应**：把网络拿到的字节 `TextDecoder` 还原成文本。
- **流式文本**：分块到达的日志 / CSV 用 `{ stream: true }` 或 `TextDecoderStream`，防止多字节被切坏。
- **算字节长度**：判断字符串 UTF-8 后占多少字节（配额、分包）。
- **Base64 往返**：用 `atob`/`btoa`（注意只搬运单字节，中文要先经 `TextEncoder`）。
## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| UTF-8 | `TextEncoder.encode()` / `encodeInto()`、`TextDecoder.decode()` | 字符串 ↔ UTF-8 字节互转 |
| 流式 | `TextEncoderStream`、`TextDecoderStream` | 把编解码接进 Streams 管道，安全处理分块文本 |
| Base64 | `atob()`、`btoa()` | 单字节（Latin1）字符串 ↔ Base64；搬二进制要先经 `TextEncoder` |

> 完整用法见 [MDN TextEncoder](https://developer.mozilla.org/zh-CN/docs/Web/API/TextEncoder)。

## 宿主作用域

- **Window**：全部可用。
- **Worker**：可用，是 Worker 里解析文本流的标准工具。
- **服务端运行时**：`TextEncoder` / `TextDecoder` 是 WinterTC 对齐的核心能力，Node / Deno / Bun / workerd 均有全局；`atob` / `btoa` 也已在这些运行时补齐。

## 异步与取消

`encode` / `decode` 是同步的。要处理"分块到达的文本流"，用 `TextEncoderStream` / `TextDecoderStream`——它们是 [Streams](/parts/fundamentals/streams) 里的 `TransformStream`，天然带背压与异步。

## 安全与权限边界

无权限门槛。`TextDecoder` 默认会替换非法字节，`fatal: true` 则改为抛 `TypeError`，用于严格校验输入编码。

## 生命周期与资源释放

无长生命周期资源，随作用域回收。`encodeInto()` 写入已有的 `Uint8Array` 可减少临时分配，注意目标 buffer 要够大。

## 选型边界与兼容性

- **字符串 ↔ UTF-8**：一律用 `TextEncoder` / `TextDecoder`，别用已废弃的 `escape` / `unescape`。
- **Base64**：`atob` / `btoa` 只搬运 Latin1，传真实二进制要先经 `TextEncoder`（或按字节自己拼），否则非 ASCII 会出错。
- **跨块多字节**：流式场景必须用 `{ stream: true }` 或 `TextDecoderStream`，否则一个汉字被拆到两个 chunk 会变乱码。
- **兼容性**：`TextEncoder` / `TextDecoder` 全端可用，细节以 BCD 为准。

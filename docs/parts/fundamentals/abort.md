---
tier: T1
---

# 取消操作

JS 的异步一旦发起就很难喊停。`fetch` 早年根本没法取消，XMLHttpRequest 有自己的 `abort()`，定时器靠 `clearTimeout`，事件监听靠 `removeEventListener`——每个 API 各配一套"怎么停"，而且一个操作想同时通知好几个地方"别干了"更是没有统一办法。

WHATWG 用 **`AbortController` + `AbortSignal`** 把这个空档补上：先给 fetch 提供标准取消手段，再把 `AbortSignal` 做成一张**跨 API 通用的"撤回单"**——凡是接收 `signal` 的操作（fetch、事件监听、Streams、各类返回 Promise 的异步 API），认的都是同一张单。一个 controller 一 `abort()`，接了它 signal 的地方全部收到、统一中止。

**今天你通常会在这些地方用到它：**

- **取消过期请求**：搜索框连续输入时，`abort()` 掉上一次还没回来的 `fetch`，避免旧结果覆盖新结果。
- **超时控制**：用 `AbortSignal.timeout(5000)` 给请求加个"到点自动取消"。
- **组件卸载批量清理**：给多个 `addEventListener` 传同一个 `signal`，卸载时一次 `abort()` 全解绑。
- **取消上传 / 下载 / 流**：把 signal 交给 Streams 或自定义拉取逻辑中止。
- **合并取消源**：`AbortSignal.any([...])` 把"用户取消"和"超时"等多个信号合成一个。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 取消源 | `AbortController`、`controller.abort(reason)` | 持有并触发取消，一 `abort()` 通知所有接了它 signal 的一方 |
| 撤回单 | `AbortSignal`、`signal.aborted` / `reason` / `onabort` | 传给各 API 的信号；一次性，abort 后带 `reason` 说明原因 |
| 便捷构造 | `AbortSignal.timeout()`、`AbortSignal.abort()`、`AbortSignal.any()` | 定时自动取消 / 立即取消 / 多信号合并 |
| 消费方 | `fetch(…, { signal })`、`addEventListener(…, { signal })`、`signal.throwIfAborted()` | 接收信号的一端，触发后中止 / 解绑 / 抛 `AbortError` |

> 完整用法见 [MDN AbortController](https://developer.mozilla.org/zh-CN/docs/Web/API/AbortController)。

## 宿主作用域

- **Window**：可用。
- **Worker**：可用，Dedicated / Shared / Service Worker 都支持。
- **服务端运行时**：Node、Deno、Bun、workerd 均原生提供（WinterTC 对齐的核心能力之一）。`AbortSignal.timeout / any` 属较新成员，目标运行时是否支持以 BCD / 版本为准。

## 异步与取消

本身就是"取消"这件事的实现方式：`signal` 是一个 `EventTarget`，`abort()` 时触发 `abort` 事件，接了它的 Promise 会以 `DOMException`（`name === 'AbortError'`）reject。可预先用 `signal.addEventListener('abort', …)` 或在 async 函数里 `await` 后用 `throwIfAborted()` 检查。

## 安全与权限边界

无权限门槛。但取消是**协作式**的——只有主动接收并响应 `signal` 的 API 才会真的停；对不认 signal 的老式轮询、已经发出的网络包，`abort()` 只是通知你这边别再处理结果。

## 生命周期与资源释放

`AbortSignal` 是**一次性**的，`abort()` 之后无法复原，要再用得新建 controller。忘记 `abort()` / 不移除监听，会让过期回调继续跑、持有闭包，是常见泄漏与竞态来源；用 `signal` 统一绑定作用域生命周期最省心。

## 选型边界与兼容性

- **需要中途停止、超时、或一次取消通知多处**：用 `AbortController`。
- **只想拿一个最终结果**：直接把请求包成 Promise 或用 `{ once: true }`，不必动用 signal。
- **老接口不支持 signal**（如某些轮询）：只能自己用标志位 + `clearInterval` 兜住。
- **兼容性**：核心 `AbortController/Signal` 全端可用，便捷构造以 BCD 为准。

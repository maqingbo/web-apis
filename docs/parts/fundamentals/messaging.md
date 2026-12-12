---
tier: T1
---

# 消息通信

浏览器里的执行上下文彼此隔离——主线程和 Worker、父页面和 iframe、多个标签页之间，谁都不能直接读对方的对象。想要"带数据地说句话、对方收到后回应"，就需要一套跨上下文的传话机制。

最原始的是 **`window.postMessage`**（HTML 规范）：向另一个 Window 投递一条消息，数据经结构化克隆、附带来源信息，跨源也能用但要校验。后来 **`MessageChannel` / `MessagePort`** 提供了一对一、可私有传递的端口通道，**`BroadcastChannel`** 则让同一源下的多个上下文做"一对多广播"。Worker 的收发本身也建立在 `MessageEvent` 这套结构上——所以它是跨线程 / 跨文档通信的共同底座。

**今天你通常会在这些地方用到它：**

- **主线程 ↔ Worker**：`worker.postMessage(data)` 发任务，Worker 用 `postMessage` 回结果。
- **页面 ↔ 内嵌 iframe**：父子窗口跨域传话（如嵌入第三方组件、支付 / 登录弹窗回传）。
- **多标签页同步**：同源多个标签页之间用 `BroadcastChannel` 广播状态变更。
- **插件 / 沙箱边界**：受控环境（沙箱 iframe、扩展）只能通过 postMessage 与宿主通信。
- **解耦的事件总线**：页面内模块间用 `MessageChannel` 传端口，避免直接依赖。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 定向投递 | `Window.postMessage(data, targetOrigin, [transfer])` | 向某个 Window / iframe / Worker 发消息；跨源必须约束 `targetOrigin` |
| 私有通道 | `MessageChannel`（`port1` / `port2`）、`MessagePort.postMessage` / `onmessage` / `close` | 创建一对端口做点对点、可转移给别处的通道 |
| 同源广播 | `BroadcastChannel(name)`、`.postMessage` / `.onmessage` / `.close` | 同源多个上下文之间一对多广播 |
| 接收端 | `message` 事件、`MessageEvent.data` / `origin` / `source` / `ports` | 收消息、取负载与来源、拿回传的端口 |

> 完整用法见 [MDN postMessage](https://developer.mozilla.org/zh-CN/docs/Web/API/Window/postMessage)。Worker 侧的收发、Service Worker 的 `Clients` 通信见[并发、后台与推送](/parts/workers/)。

## 宿主作用域

- **Window**：全部可用。
- **Worker**：`postMessage` / `MessageChannel` / `MessagePort` 可用；`BroadcastChannel` 在 Dedicated Worker 也可用。
- **服务端运行时**：`postMessage` 语义属于浏览器上下文，Node / Deno 等**没有** `BroadcastChannel` / `Window.postMessage` 这套（各自有自己的进程 IPC，非本 API）。

## 异步与取消

异步、事件驱动：发送方 `postMessage` 不等待，接收方通过 `message` 事件取结果。解绑用 `removeEventListener` 或[取消操作](/parts/fundamentals/abort)的 `signal`；`BroadcastChannel` / `MessagePort` 用完要 `close()`，否则通道一直存活。

## 安全与权限边界

**跨源通信的头号纪律是 origin 校验**：发送时用具体的 `targetOrigin` 而不是 `*`（`*` 会把数据泄露给任意来源）；接收时检查 `MessageEvent.origin` 与可信来源匹配、`data` 做类型/字段校验。`postMessage` 传的数据走结构化克隆，函数、DOM 节点传不过去；`ArrayBuffer` 等可放进 `transfer` 列表零拷贝转移所有权。

## 生命周期与资源释放

`BroadcastChannel`、`MessagePort` 是有生命周期的连接对象，不用了要 `close()`；页面里的 `message` 监听记得随作用域解绑，否则闭包与通道会长期占用。`MessagePort` 被 GC 前若不 `close`/`start` 可能收不到消息（老式坑，现代用 `onmessage` 会自动 start）。

## 选型边界与兼容性

- **同源多标签 / 多上下文广播**：`BroadcastChannel`（最省事）。
- **要一条私有、可转移的通道**：`MessageChannel`。
- **跨窗口 / 跨域 / 与 iframe、Worker 对话**：`Window.postMessage` + origin 校验。
- **同一文档内模块解耦**：直接用事件或状态管理即可，不必动用跨上下文通道。
- **兼容性**：`postMessage` / `MessageChannel` 全平台；`BroadcastChannel` 现代浏览器普遍支持，服务端运行时不提供，以 BCD 为准。

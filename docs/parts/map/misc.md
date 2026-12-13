---
tier: T1
---

# 其他机制

有一小类东西横切在所有 API 之上，不属于任何一个能力域——没有它们，谁都得重复造一遍；单独给它们各开一页又太薄。本页就是这类**无家可归的横切机制**的统一收留处：目前是通用错误，以后再遇到同类就往这里加。

## 通用错误

> **定位**：它是 Web 平台的**统一错误协议**。早年各 API 报错各自为政——有的抛字符串、有的自定义对象，随着 API 越来越多，需要一个统一"错误类型 + 标准错误名"的约定。

`DOMException` 是标准载体：每个 Web API 失败时抛出的都是它，靠 **`name`**（`AbortError`、`SecurityError`、`QuotaExceededError`、`InvalidStateError`、`NotSupportedError`…）区分种类，`message` 只是人读的描述。`ErrorEvent` 是 `window.onerror` 与 Worker 错误事件的载体（带 `message`/`filename`/`lineno`）；`PromiseRejectionEvent` 是 `unhandledrejection` / `rejectionhandled` 事件的载体（带 `promise` 与 `reason`）。

**今天你通常会在这些地方碰到它：**

- **取消请求**：`fetch` 被 abort 后 Promise reject 一个 `name === 'AbortError'` 的 `DOMException`——判断是不是"用户主动取消"就看它。
- **权限与安全拒绝**：剪贴板、摄像头、通知被拒 → `NotAllowedError`；跨源受限 → `SecurityError`。
- **存储配额**：IndexedDB / 存储写满 → `QuotaExceededError`。
- **全局兜底**：`window.onerror`（`ErrorEvent`）与 `unhandledrejection`（`PromiseRejectionEvent`）做上报。

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 平台错误 | `DOMException`、`.name` / `.message` | Web API 失败的标准类型；按 `name` 枚举分类 |
| 全局脚本错误 | `ErrorEvent`、`window.onerror`、`unhandledrejection` | 捕获运行时错误与未处理的 Promise 拒绝 |

> 完整用法见 [MDN DOMException](https://developer.mozilla.org/zh-CN/docs/Web/API/DOMException)。

**边界与注意**：

- `DOMException` 是 **DOM 层**的错误类型，不是 JS 内建 `Error` 的替代——业务逻辑自己的错误仍然抛 `Error` 子类。
- **判断错误类别要用 `e.name`**，别去匹配 `message` 文本（不同浏览器措辞不同）。
- `code` 属性是历史遗留的数字枚举，新代码不要依赖。

## 延伸阅读

- MDN：`DOMException`、`ErrorEvent`、`PromiseRejectionEvent`。
- 站内相关：[事件模型](/parts/fundamentals/event)（`ErrorEvent`、`PromiseRejectionEvent` 都是事件）、[取消操作](/parts/fundamentals/abort)（`AbortError` 的来源）。

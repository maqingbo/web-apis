---
tier: T1
---

# XMLHttpRequest

网页"不刷新就能跟服务器换数据"这件事，最早就是靠它实现的：2000 年前后 IE 以 `XMLHTTP` 组件首创，随后各浏览器跟进，2006 年前后以 **AJAX** 之名成为 Web 应用的基石——Gmail、Google Maps 这类应用都是踩着它起来的。在那之前，想异步取数据只能藏 iframe、script hack。

[Fetch](/parts/getData/fetch) 出现后，新代码大多不再手写 XHR，但这一族仍保有**两个独有价值**：`xhr.upload` 提供的**上传进度事件**（fetch 至今没有对应物），以及覆盖极广的兼容面——大量存量代码、老 WebView 仍只能跑 XHR。所以它今天的位置是：**存量兼容 + 上传进度**。

**今天你通常会在这些地方用到它：**

- **维护老代码**：存量项目、老旧封装库仍是 XHR。
- **上传进度条**：`xhr.upload.onprogress` 是标准里唯一现成的上传进度事件。
- **下载进度**：`onprogress` 按已接收字节触发（fetch 要自己读流计数）。
- **老环境兼容**：不支持 fetch 的内嵌 WebView / 老浏览器。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 发起请求 | `open()`、`send()`、`setRequestHeader()`、`overrideMimeType()` | 配置并发起一次 HTTP 请求 |
| 读取响应 | `status` / `statusText`、`response`、`responseType`（text/json/arrayBuffer/blob…）、`getResponseHeader()` | 取状态码与响应体 |
| 进度与生命周期 | `ProgressEvent`、`onprogress`（`xhr.upload.onprogress` 为上传）、`onload` / `onerror` / `ontimeout` / `onloadend`、`timeout`、`abort()` | 下载/上传进度、成功失败与超时取消 |
| 请求体 | `FormData`、`Blob`、`URLSearchParams` | 构造表单（multipart）或二进制请求体 |

> 完整用法见 [MDN XMLHttpRequest](https://developer.mozilla.org/zh-CN/docs/Web/API/XMLHttpRequest)。`FormData` 的构造与文件上传细节见 MDN，配合 `<input type="file">` 与 `Blob`/`File`（见 [Blob 与文件](/parts/fundamentals/blob-file)）使用。

## 宿主作用域

- **Window**：可用。
- **Worker**：Dedicated / Shared Worker 可用；**Service Worker 里没有 XHR**（规范特意排除，SW 只允许 fetch）。
- **服务端运行时**：不提供（它是浏览器客户端 API）。

## 异步与取消

事件回调模型：`onreadystatechange`（老）或 `load` / `error` / `timeout` / `loadend`（现代）。**主线程同步模式已被禁用并弃用**，不要再传 `open()` 的第三参 `false`。没有 `AbortSignal`，取消与超时分别用 `abort()` 和 `timeout` 属性。

## 安全与权限边界

受同源策略与 CORS 约束，跨源需服务端返回 CORS 头；`withCredentials: true` 才会跨源携带 Cookie（且服务端不能用 `*` 通配）。同步 + 跨源被规范直接禁止。

## 生命周期与资源释放

请求对象随作用域回收，无显式释放；未完成的请求用 `abort()` 终止。事件监听器挂在 xhr 对象上，对象回收即随之消失，泄漏风险低于 window 级监听。

## 选型边界与兼容性

- **新代码**：优先 [Fetch](/parts/getData/fetch)（Promise 化、可流式、可被 SW 拦截）。
- **要上传进度 / 兼容老环境**：XHR 仍是标准答案。
- **需要流式读响应**：fetch + Streams（XHR 的 `responseType` 没有流式）。
- **兼容性**：全平台浏览器支持；SW 与服务端运行时均无。

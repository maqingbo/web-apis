---
tier: T0
---

# 基础与数据模型

Web API 运行在浏览器提供的宿主环境中。理解全局对象、事件循环、事件模型、取消机制和数据交换方式之后，再学习具体 API，会更容易判断它在哪里可用、如何组合以及何时释放资源。

## API 地图

| 主题 | 正文 | 涵盖 |
| --- | --- | --- |
| 全局环境与宿主对象 | 见本页「执行环境」 | `Window`、`WorkerGlobalScope`、`globalThis`、`Navigator` |
| 事件模型 | [事件模型](/parts/fundamentals/event) | `EventTarget`、`Event`、`CustomEvent` |
| 消息通信 | [消息通信](/parts/fundamentals/messaging) | `postMessage`、`MessageChannel`、`BroadcastChannel` |
| Blob 与文件 | [Blob 与文件](/parts/fundamentals/blob-file) | `Blob`、`File`、对象 URL、File System Access、`CompressionStream` |
| 字节与内存 | [字节与内存](/parts/fundamentals/memory) | `ArrayBuffer`、TypedArray、`DataView`、`structuredClone`、`SharedArrayBuffer` |
| 文本与编码 | [文本与编码](/parts/fundamentals/encoding) | `TextEncoder`、`TextDecoder`、`atob`、`btoa` |
| URL 与查询串 | [URL 与查询串](/parts/fundamentals/url) | `URL`、`URLSearchParams` |
| Streams | [Streams](/parts/fundamentals/streams) | `ReadableStream`、`WritableStream`、`TransformStream`、背压 |
| WebAssembly | [WebAssembly](/parts/fundamentals/webassembly) | Wasm 字节码与 JS 接口面 |
| 取消操作 | [取消操作](/parts/fundamentals/abort) | `AbortController`、`AbortSignal` |

> 任务调度（`setTimeout` / 微任务 / `requestAnimationFrame`）、通用错误（`DOMException`）等属**机制**，不单开页，散见本页「运行机制」与各 API；Promise、JSON 来自 ECMAScript 语言本身，与 Web API 配合使用。

Promise、JSON、`Atomics` 等能力来自 ECMAScript，但会与 Web API 大量配合使用。学习时需要区分语言能力和宿主环境能力，不必把二者割裂开。结构化克隆支持循环引用、Map、Set、ArrayBuffer 等复杂数据，但不会产生可直接保存或通过 HTTP 交换的公开字符串格式。

## 执行环境

- `Window` 对应页面主线程，可以访问 DOM 和用户界面。
- Dedicated Worker 和 Shared Worker 拥有独立的全局环境，不能直接操作 DOM。
- Service Worker 位于页面和网络之间，具有安装、激活和按需终止的生命周期。
- Worklet 运行在浏览器特定管线中，适合音频或渲染等低延迟任务。

接口是否可用取决于规范中的暴露范围、安全上下文和浏览器实现，不能只根据接口名称判断。

## 运行机制

浏览器通过事件循环协调脚本、用户交互、网络和渲染。一次任务执行结束后会清空微任务队列，然后浏览器才有机会进行渲染。Promise 回调属于微任务，定时器和多数事件回调属于任务。

“异步”不等于“并行”。主线程上的长任务仍会阻塞输入和渲染，计算密集型工作应拆分任务或交给 Worker。

## 已有专题

- 本页能力地图：URL、取消、事件、内存、编码、Blob、Streams、消息、Wasm（见上表）
- 后台与并发：[并发、后台与推送](/parts/workers/)
- 性能与观察：[性能与观察](/parts/performance/)
- 全站归属与正文位置：[API 总索引](/parts/map/api-index)

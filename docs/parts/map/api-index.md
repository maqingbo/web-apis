# API 总索引

本页是全站 API 的总目录：按能力领域列出每个接口，标明**详细讲解在哪一篇**、由哪个组织制定、以及能否在服务端运行时使用。

三种用法：

- **找正文**：想读某个 API，先在对应领域的小节里定位它，直接点「正文」列的链接。
- **看归属**：同一个 API 常常出现在多个分类概览里。「正文」列给出展开讲解的那一栏；其余概览只按各自场景简略提及。
- **判断优先级**：「来源」列区分正式标准、孵化提案与厂商扩展；「跨端」列区分全端可用、仅浏览器可用与仅运行时可用。

> 「来源」与「跨端」是学习用的粗粒度标注。判断某个接口在你的目标浏览器或运行时是否可用，请以 MDN、BCD（browser-compat-data）和规范原文为准；标注为 `WICG` 与 `厂商` 的条目尤其要按版本确认。

## 本站用词约定

同一个概念在不同文档里常有多个名字，本站统一按左列书写：

| 本站写法 | 其他常见叫法 | 区别 |
| --- | --- | --- |
| Cache API | Cache Storage（指接口时） | `caches` / `CacheStorage` / `Cache` 这套接口是 Cache API；「Cache Storage」指存放 `Request`/`Response` 的位置 |
| 数据存储与缓存 | 客户端存储 | 分类名称，与侧边栏一致 |
| Window 与全局对象 | BOM | 见[总览](/parts/map/)中「告别过时的 BOM 概念」；BOM 不再作为体系名词使用 |
| 服务端与运行时能力 | 服务端 API | 涵盖 Node.js、Deno、Bun、workerd 等非浏览器运行时 |
| 浏览器内建 AI | 端侧模型 / Web AI | 分类名统一为「浏览器内建 AI」，具体接口沿用 `LanguageModel` 等原名 |

## 同一 API 的正文位置

下列接口会出现在两个以上分类的概览地图里。表中「正文」是展开讲解的那一栏，其余位置按各自场景引用，不重复展开。

| API / 主题 | 正文 | 也会在这些概览中出现 | 放在这里的原因 |
| --- | --- | --- | --- |
| `postMessage`、`MessageChannel` / `MessagePort`、`BroadcastChannel` | [基础与数据模型](/parts/fundamentals/) | 并发、后台与推送、安全模型 | 所有宿主上下文通用的通信原语，不限于 Worker |
| `SharedArrayBuffer`、`Atomics` | [字节与内存](/parts/fundamentals/memory) | 基础与数据模型、并发、后台与推送、安全模型 | 本质是一种内存表示；并发与安全侧只讲使用前提 |
| Streams（`ReadableStream` / `WritableStream` / `TransformStream`） | [基础与数据模型](/parts/fundamentals/) | 二进制与流、网络与数据传输、数据存储与缓存 | 与事件、Promise 并列的第三种异步模型，属于基础设施 |
| `structuredClone()`、transferable objects | [基础与数据模型](/parts/fundamentals/) | 二进制与流、并发、后台与推送 | 克隆算法定义在 HTML 规范，是消息与持久化的共同底座 |
| `MediaDevices`、`getUserMedia()`、`getDisplayMedia()` | [音视频与语音](/parts/av/) | 设备与传感器、WebRTC | 轨道模型与媒体处理同属一套体系，另两处只讲入口 |
| `FormData` | [网络与数据传输](/parts/getData/) | 文档与界面 | 主要用于构造请求体；表单侧只讲与 `<form>` 的衔接 |
| Service Worker、`FetchEvent` | [并发、后台与推送](/parts/workers/) | 网络与数据传输、数据存储与缓存 | 生命周期与安装激活模型是它的核心，其他章节按场景引用 |
| Worklet（`AudioWorklet` / `PaintWorklet`） | [并发、后台与推送](/parts/workers/) | 基础与数据模型、音视频与语音、图形与渲染 | 属于浏览器管线内的受限执行环境；音视频与图形只讲各自用法 |
| `MutationObserver` / `ResizeObserver` / `IntersectionObserver` | [性能与观察](/parts/performance/) | 文档与界面 | 三者是同一套异步观察机制，性能侧统一讲调度与批量 |
| 定时器与任务队列（`setTimeout` / `setInterval` / `queueMicrotask`） | [基础与数据模型](/parts/fundamentals/) | 性能与观察 | 与事件循环的对应关系属于基础认知 |
| 渲染时机与优先级调度（`requestAnimationFrame` / `requestIdleCallback`） | [性能与观察](/parts/performance/) | 基础与数据模型 | 目的是控制卡顿与主线程占用 |
| Page Visibility、freeze / resume、BFCache | [性能与观察](/parts/performance/) | 文档与界面 | 页面生命周期与往返缓存属于状态恢复主题 |
| `TextEncoder` / `TextDecoder` 及流式变体 | [文本与编码](/parts/fundamentals/encoding) | 基础与数据模型 | 属于「字符串 ↔ 字节」这一层 |
| `URL`、`URLSearchParams` | [基础与数据模型](/parts/fundamentals/) | 网络与数据传输 | 解析与构造是通用底座，网络侧只用于构造请求体 |
| `ImageData` / `ImageBitmap` / `createImageBitmap()` | [图形与渲染](/parts/draw/) | 二进制与流 | 像素数据与解码流程服务于绘制 |
| Cookie、`document.cookie`、Cookie Store API | [数据存储与缓存](/parts/storage/) | 安全模型 | 存储属性是本体，安全侧只讲策略与限制 |
| Cache API | [数据存储与缓存](/parts/storage/) | 并发、后台与推送 | 与 HTTP 缓存、Service Worker 的对比集中在存储一栏 |
| Web Authentication、Credential Management | [密码学与身份](/parts/crypto/) | 设备与传感器 | 属于认证与凭据体系，设备侧只讲硬件认证器形态 |
| Push API、Notifications API | [并发、后台与推送](/parts/workers/) | 设备与传感器 | 触发时机与生命周期都由 Service Worker 承载 |
| Network Information API | [网络与数据传输](/parts/getData/) | 设备与传感器 | 描述连接质量，属于网络能力 |
| `navigator.permissions`、Permissions Policy | [安全模型](/parts/security/) | 设备与传感器、并发、后台与推送 | 权限模型只在安全一栏展开 |
| Local Network Access | [安全模型](/parts/security/) | 网络与数据传输 | 是访问控制机制，网络侧按请求限制引用 |

## 分领域索引

以下 13 节与[总览](/parts/map/)的 13 分类、侧边栏四大块分组完全一致：基础与数据模型 → 文档与界面 / 网络 / 存储 / 图形 / 音视频 / 并发 / 设备 / AI → 密码 / 安全 / 性能 → 服务端。「专题待补」表示该接口已在分类地图中列出，但还没有独立文章。

### 1. 基础与数据模型

涵盖执行环境、事件、取消与调度、URL，以及字节与内存表示（原始内存 / 视图 / 文本编码 / Blob / 文件 / 压缩 / 共享内存）、流式与克隆、WebAssembly 互操作。

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 全局环境与宿主对象 | `Window`、`WorkerGlobalScope`、`globalThis`、`Navigator` | [基础与数据模型](/parts/fundamentals/) | WHATWG / 厂商 | 浏览器 |
| 事件模型 | `EventTarget`、`Event`、`CustomEvent` | [事件模型](/parts/fundamentals/event) | WHATWG | 全端 |
| 取消操作 | `AbortController`、`AbortSignal` | [取消操作](/parts/fundamentals/abort) | WHATWG | 全端 |
| 定时器与任务队列 | `setTimeout()`、`setInterval()`、`queueMicrotask()` | 机制（见[基础与数据模型](/parts/fundamentals/)「运行机制」；rAF 见性能与观察） | WHATWG | 全端 |
| 渲染时机与调度 | `requestAnimationFrame()`、`requestIdleCallback()`、Task Scheduling | [性能与观察](/parts/performance/) | W3C / WICG | 浏览器 |
| URL 与查询串 | `URL`、`URLSearchParams` | [URL 与查询串](/parts/fundamentals/url) | WHATWG | 全端 |
| 流式数据与背压 | `ReadableStream`、`WritableStream`、`TransformStream`、Streams API | [Streams](/parts/fundamentals/streams) | WHATWG | 全端 |
| 消息通信 | `postMessage()`、`MessageChannel` / `MessagePort`、`BroadcastChannel` | [消息通信](/parts/fundamentals/messaging) | WHATWG | 混合 |
| 对象序列化与复制 | `structuredClone()`、结构化克隆算法、transferable objects | [字节与内存](/parts/fundamentals/memory) | WHATWG | 全端 |
| 通用错误 | `DOMException`、`ErrorEvent`、`PromiseRejectionEvent` | [其他机制](/parts/map/misc) | WHATWG | 全端 |
| 原始内存 | `ArrayBuffer`、Resizable ArrayBuffer、`DataView` | [字节与内存](/parts/fundamentals/memory) | Ecma | 全端 |
| 数值视图 | TypedArray 家族（`Uint8Array`、`Float32Array` 等） | [字节与内存](/parts/fundamentals/memory) | Ecma | 全端 |
| 文本编码 | `TextEncoder`、`TextDecoder` 及流式变体、`atob()` / `btoa()` | [文本与编码](/parts/fundamentals/encoding) | WHATWG | 全端 |
| Blob 与对象 URL | `Blob`、`URL.createObjectURL()`、`Blob.stream()` | [Blob 与文件](/parts/fundamentals/blob-file) | WHATWG | 全端 |
| 文件对象 | `File`、`FileList`、`FileReader` | [Blob 与文件](/parts/fundamentals/blob-file) | W3C | 浏览器 |
| 文件选择与本地读写 | `<input type="file">`、HTML Drag and Drop、File System Access API | [Blob 与文件](/parts/fundamentals/blob-file) | WICG / WHATWG | 浏览器 |
| 数据压缩 | `CompressionStream`、`DecompressionStream` | [Blob 与文件](/parts/fundamentals/blob-file) | WHATWG | 全端 |
| 共享内存 | `SharedArrayBuffer`、`Atomics` | [字节与内存](/parts/fundamentals/memory) | Ecma / WHATWG | 混合 |
| WebAssembly | WebAssembly、`WebAssembly.instantiate()`、WasmGC | [WebAssembly](/parts/fundamentals/webassembly) | W3C | 全端 |
| 图像数据 | `ImageData`、`ImageBitmap`、`createImageBitmap()` | [图形与渲染](/parts/draw/) | WHATWG / W3C | 混合 |

### 2. 文档与界面

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| DOM 树与节点 | `Document`、`Node`、`Element`、`DocumentFragment` | [DOM](/parts/document/DOM) | WHATWG | 浏览器 |
| 查询与遍历 | `querySelector()`、`NodeIterator`、`TreeWalker`、`Range`、`Selection` | [DOM](/parts/document/DOM) | WHATWG | 浏览器 |
| HTML 元素与语义 | `HTMLElement`、各元素专用接口、`HTMLDialogElement` | [HTML 元素与语义](/parts/document/html) | WHATWG | 浏览器 |
| 表单与原生校验 | `HTMLFormElement`、`HTMLInputElement`、Constraint Validation、`ValidityState` | [HTML 元素与语义](/parts/document/html) | WHATWG | 浏览器 |
| 文档解析与序列化 | `DOMParser`、`XMLSerializer` | 机制（见 [DOM](/parts/document/DOM)） | WHATWG / W3C | 浏览器 |
| 指针与键盘输入 | UI Events、Pointer Events、Keyboard Events、Input Events | [事件模型](/parts/fundamentals/event) | W3C | 浏览器 |
| 拖放 | HTML Drag and Drop、`DataTransfer` | [拖放](/parts/document/dragdrop) | WHATWG | 浏览器 |
| 剪贴板 | Clipboard API、Clipboard Events | [设备与传感器](/parts/device/) | WICG | 浏览器 |
| 样式接口 | CSSOM、`CSSStyleSheet`、`CSSRule`、`getComputedStyle()`、`matchMedia()` | [CSSOM](/parts/document/cssom) | W3C | 浏览器 |
| 页面与窗口 | `Window`、`Location`、History API、Navigation API、Page Visibility | [页面与窗口](/parts/document/navigation) | WHATWG / W3C | 浏览器 |
| 界面模式 | Fullscreen、Pointer Lock、Popover（View Transition 见动画页） | [界面模式](/parts/document/interfaceModes) | W3C / WICG | 浏览器 |
| 动画 | Web Animations API、View Transitions：`Animation`、`KeyframeEffect`、`Element.animate()`、`startViewTransition()` | [动画](/parts/document/animation) | W3C | 浏览器 |
| Web Components | Custom Elements、Shadow DOM、`HTMLTemplateElement` | [Web Components](/parts/document/webcomponents) | WHATWG / W3C | 浏览器 |
| 元素观察 | `ResizeObserver`、`IntersectionObserver`（`MutationObserver` 见 [DOM](/parts/document/DOM)） | [元素观察](/parts/document/observers) | W3C | 浏览器 |
| 无障碍 | WAI-ARIA、`ariaNotify()`、`inert`、焦点顺序 | [无障碍](/parts/document/a11y) | W3C | 浏览器 |
| 无障碍 | WAI-ARIA、`ariaNotify()`、`inert`、焦点顺序与焦点可见性 | 专题待补 | W3C | 浏览器 |
| 变更观察 | `MutationObserver` | [性能与观察](/parts/performance/) | WHATWG | 浏览器 |
| 尺寸与可见性 | `ResizeObserver`、`IntersectionObserver`、Page Visibility | [性能与观察](/parts/performance/) | WHATWG / W3C | 浏览器 |

### 3. 网络与数据传输

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| HTTP 请求 | Fetch API：`fetch()`、`Request`、`Response`、`Headers` | [Fetch](/parts/getData/fetch) | WHATWG | 全端 |
| 传统 HTTP 请求 | `XMLHttpRequest`、`ProgressEvent` | [XMLHttpRequest](/parts/getData/XHR) | WHATWG | 混合 |
| 请求体与表单编码 | `FormData`、`URLSearchParams`、Blob、ArrayBuffer | 机制（并入 Fetch / XHR，见[网络与数据传输](/parts/getData/)） | WHATWG | 全端 |
| 服务端单向推送 | Server-Sent Events、`EventSource` | [SSE（服务端推送）](/parts/getData/sse) | WHATWG | 全端 |
| 双向长连接 | WebSocket API：`WebSocket` | [WebSocket](/parts/getData/websocket) | WHATWG / IETF | 混合 |
| 低延迟多路传输 | WebTransport：`WebTransport`、`WebTransportBiDirectionalStream` | [WebTransport](/parts/getData/webtransport) | WICG / IETF | 混合 |
| 页面退出时发送 | Beacon API：`navigator.sendBeacon()` | 机制（见[网络与数据传输](/parts/getData/)） | W3C | 浏览器 |
| 连接状态 | `navigator.onLine`、Network Information API | 机制（见[网络与数据传输](/parts/getData/)） | W3C | 浏览器 |
| 本机与内网访问 | Local Network Access 对请求的影响 | [安全模型](/parts/security/) | WICG | 浏览器 |
| 流式传输 | `ReadableStream` 消费响应 | [基础与数据模型](/parts/fundamentals/) | WHATWG | 全端 |
| 网络代理 | Service Worker、`FetchEvent` | [并发、后台与推送](/parts/workers/) | W3C | 浏览器 |

### 4. 数据存储与缓存

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 键值存储 | Web Storage：`localStorage`、`sessionStorage`、`StorageEvent` | [Web Storage](/parts/storage/webStorage) | WHATWG | 混合 |
| 结构化数据库 | IndexedDB：`IDBFactory`、`IDBDatabase`、`IDBTransaction`、`IDBObjectStore`、`IDBIndex` | [IndexedDB](/parts/storage/indexDB) | W3C | 浏览器 |
| 请求响应缓存 | Cache API：`caches`、`CacheStorage`、`Cache` | [Cache API](/parts/storage/cache) | W3C | 浏览器 |
| HTTP 状态存储 | Cookie、`document.cookie`、Cookie Store API | [Cookie](/parts/storage/cookie) | WHATWG / 厂商 | 浏览器 |
| 配额与持久化 | Storage API：`navigator.storage.estimate()`、`persist()`、`persisted()` | [配额与持久化](/parts/storage/quota) | W3C | 混合 |
| 站点私有文件系统 | Origin Private File System、`navigator.storage.getDirectory()` | [OPFS](/parts/storage/opfs) | W3C | 浏览器 |
| 第三方存储访问 | Storage Access API | [安全模型](/parts/security/) | WICG | 浏览器 |

### 5. 图形与渲染

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 矢量图形 | SVG、SVG DOM、`SVGElement`、`SVGGeometryElement` | [SVG](/parts/draw/svg) | W3C | 浏览器 |
| 二维绘制 | Canvas API、`HTMLCanvasElement`、`CanvasRenderingContext2D`、`Path2D` | [Canvas 2D](/parts/draw/canvas) | WHATWG | 浏览器 |
| 离屏绘制 | `OffscreenCanvas`、`createImageBitmap()` | [OffscreenCanvas](/parts/draw/offscreenCanvas) | WHATWG | 浏览器 |
| 三维与 GPU 绘制 | WebGL、WebGL 2、`WebGLRenderingContext`、`WebGL2RenderingContext` | [WebGL](/parts/draw/webgl) | Khronos | 浏览器 |
| 现代 GPU | WebGPU：`GPU`、`GPUAdapter`、`GPUDevice`、`GPUCanvasContext` | [WebGPU](/parts/draw/webGPU) | W3C | 浏览器 |
| 像素数据与解码 | `ImageData`、`ImageBitmap`、`createImageBitmap()` | [图像数据与资源](/parts/draw/imageData) | WHATWG / W3C | 混合 |
| CSS 绘制扩展 | CSS Painting API、`registerPaint()` | 机制（见[图形与渲染](/parts/draw/)） | W3C | 浏览器 |
| 导出与捕获 | `toBlob()`、`toDataURL()`、`captureStream()` | 机制（见[图形与渲染](/parts/draw/)） | WHATWG | 浏览器 |
| 图像解码 | WebCodecs `ImageDecoder` | [音视频与语音](/parts/av/) | W3C | 浏览器 |
| 管线钩子 | `PaintWorklet` 的 Worklet 机制 | [并发、后台与推送](/parts/workers/) | W3C | 浏览器 |

### 6. 音视频与语音

含媒体播放、采集、录制、Web Audio、WebCodecs，以及实时通信 WebRTC（媒体与连接侧统一在此）。

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 媒体播放 | `HTMLMediaElement`、`HTMLAudioElement`、`HTMLVideoElement`、`MediaError` | [媒体元素与播放控制](/parts/av/media) | WHATWG | 浏览器 |
| 字幕与定时文本 | `TextTrack`、`TextTrackList`、`VTTCue` | [媒体元素与播放控制](/parts/av/media) | WHATWG | 浏览器 |
| 设备采集 | Media Capture and Streams：`MediaDevices`、`MediaStream`、`MediaStreamTrack`、`getUserMedia()` | [设备采集与录制](/parts/av/capture) | W3C | 浏览器 |
| 屏幕采集 | Screen Capture API：`getDisplayMedia()` | [设备采集与录制](/parts/av/capture) | W3C | 浏览器 |
| 媒体录制 | MediaStream Recording：`MediaRecorder` | [设备采集与录制](/parts/av/capture) | W3C | 浏览器 |
| 音频处理 | Web Audio API：`AudioContext`、`AudioNode`、`AudioParam`、`AudioBuffer` | [Web Audio](/parts/av/webaudio) | W3C | 浏览器 |
| 流媒体播放 | Media Source Extensions：`MediaSource`、`SourceBuffer` | [流媒体与内容保护](/parts/av/mse) | W3C | 浏览器 |
| 内容保护 | Encrypted Media Extensions：`MediaKeys`、`MediaKeySession` | [流媒体与内容保护](/parts/av/mse) | W3C | 浏览器 |
| 底层编解码 | WebCodecs：`VideoDecoder`、`VideoEncoder`、`AudioDecoder`、`AudioEncoder` | [WebCodecs](/parts/av/webcodecs) | W3C | 浏览器 |
| 能力探测 | Media Capabilities API | [媒体元素与播放控制](/parts/av/media) | W3C | 浏览器 |
| 播放模式 | Picture-in-Picture、Remote Playback | [媒体元素与播放控制](/parts/av/media) | WICG | 浏览器 |
| 图像捕获 | Image Capture API | [设备采集与录制](/parts/av/capture) | W3C | 浏览器 |
| 音频管线钩子 | `AudioWorklet` | [并发、后台与推送](/parts/workers/) | W3C | 浏览器 |
| 对等连接 | WebRTC：`RTCPeerConnection` | [WebRTC](/parts/av/webrtc) | W3C | 浏览器 |
| 会话描述与候选 | `RTCSessionDescription`、`RTCIceCandidate`、SDP | [WebRTC](/parts/av/webrtc) | W3C / IETF | 浏览器 |
| 媒体传输控制 | `RTCRtpSender`、`RTCRtpReceiver`、`RTCRtpTransceiver` | [WebRTC](/parts/av/webrtc) | W3C | 浏览器 |
| 数据通道 | `RTCDataChannel` | [WebRTC](/parts/av/webrtc) | W3C | 浏览器 |
| 统计与诊断 | `getStats()`、`RTCStats` | [WebRTC](/parts/av/webrtc) | W3C | 浏览器 |
| 编码帧变换 | WebRTC Encoded Transform、Insertable Streams | [WebRTC](/parts/av/webrtc) | W3C | 浏览器 |

### 7. 并发、后台与推送

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 专用线程 | Web Workers：`Worker`、`DedicatedWorkerGlobalScope`、模块 Worker | [Web Workers](/parts/workers/webworkers) | WHATWG | 混合 |
| 共享线程 | `SharedWorker`、`SharedWorkerGlobalScope` | [Web Workers](/parts/workers/webworkers)（子节） | WHATWG | 浏览器 |
| 网络与后台事件 | Service Worker：`ServiceWorkerContainer`、`ServiceWorkerRegistration`、`ServiceWorkerGlobalScope` | [Service Worker](/parts/workers/serviceworker) | W3C | 浏览器 |
| 专用管线 | `AudioWorklet`、`PaintWorklet`、Worklet 基类 | 机制（见[并发、后台与推送](/parts/workers/)；用法见 Web Audio / Canvas） | W3C | 浏览器 |
| 跨页面协调 | `BroadcastChannel`、Web Locks：`navigator.locks` | [消息通信](/parts/fundamentals/messaging)（BroadcastChannel）/ 机制（Web Locks 见概览） | WHATWG / W3C | 浏览器 |
| 上下文管理 | Clients API、`WindowClient.focus()`、通知点击与跳转 | [Service Worker](/parts/workers/serviceworker) | W3C | 浏览器 |
| 后台能力 | Push API、Notifications API、Background Sync API | [消息与推送](/parts/workers/push) | W3C | 浏览器 |
| PWA 与应用化 | Web App Manifest、`beforeinstallprompt`、`prompt()`、`file_handlers`、`protocol_handlers`、Window Controls Overlay | [PWA 与应用化](/parts/workers/pwa) | W3C / 厂商 | 浏览器 |
| 周期性后台任务 | Periodic Background Sync API | [消息与推送](/parts/workers/push) | W3C | 浏览器 |
| 离线缓存 | Cache API | [数据存储与缓存](/parts/storage/) | W3C | 浏览器 |
| 消息通信 | `postMessage()`、`MessageChannel` | [基础与数据模型](/parts/fundamentals/) | WHATWG | 混合 |
| 数据传递 | 结构化克隆、transferable objects | [基础与数据模型](/parts/fundamentals/) | WHATWG | 全端 |
| 共享内存 | `SharedArrayBuffer`、`Atomics` | [字节与内存](/parts/fundamentals/memory) | Ecma / WHATWG | 混合 |

### 8. 设备与传感器

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 地理位置 | Geolocation API、`navigator.geolocation` | [地理位置](/parts/device/geolocation) | W3C | 浏览器 |
| 剪贴板 | Clipboard API、Clipboard Events | [剪贴板](/parts/device/clipboard) | WICG | 浏览器 |
| 设备方向与运动 | Device Orientation / Motion Events | [传感器与交互输入](/parts/device/sensors) | W3C | 浏览器 |
| 通用传感器 | `Accelerometer`、`Gyroscope`、`Magnetometer`、`AmbientLightSensor` | [传感器与交互输入](/parts/device/sensors) | W3C | 浏览器 |
| 外部硬件 | Web Bluetooth、WebUSB、WebHID、Web Serial、Web NFC | [连接外部硬件](/parts/device/peripherals) | W3C / WICG | 浏览器 |
| 游戏与反馈 | Gamepad API、Vibration API | [传感器与交互输入](/parts/device/sensors) | W3C | 浏览器 |
| 屏幕与电源 | Screen Orientation、Screen Wake Lock | [屏幕与电源](/parts/device/screen-power) | WHATWG / W3C | 浏览器 |
| 系统集成 | Web Share、Contact Picker、Badging | [系统集成](/parts/device/integration) | W3C / WICG | 浏览器 |
| 支付与数字商品 | Payment Request、Payment Handler、Digital Goods | [Payment Request](/parts/getData/payment) | W3C | 浏览器 |
| 设备状态 | Battery Status API | 机制（见[设备与传感器](/parts/device/)） | W3C | 浏览器 |
| 摄像头与麦克风 | `MediaDevices`、`getUserMedia()`、`getDisplayMedia()` | [设备采集与录制](/parts/av/capture) | W3C | 浏览器 |
| 通知与推送 | Notifications API、Push API | [消息与推送](/parts/workers/push) | W3C | 浏览器 |
| 凭据与认证器 | Credential Management、Web Authentication | [密码学与身份](/parts/crypto/) | W3C | 混合 |
| 网络质量 | Network Information API | [网络与数据传输](/parts/getData/) | W3C | 浏览器 |

### 9. 浏览器内建 AI

这一类接口的命名、所属组织和浏览器支持范围仍在快速变动，这里列出是为了给出方向。使用时请以 MDN、BCD 与各浏览器的发布说明为准。

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 设备端语言模型 | `LanguageModel`、`create()`、`prompt()` / `promptStreaming()`、`availability()` | [语言模型与推理](/parts/ai/language-model) | 厂商 / WICG | 浏览器 |
| 模型下载与生命周期 | 模型权重下载、`destroy()`、配额与取消、离线可用性 | [语言模型与推理](/parts/ai/language-model) | 厂商 / WICG | 浏览器 |
| 结构化输出 | 基于 JSON Schema 的受约束输出、`expectedOutputs` | [语言模型与推理](/parts/ai/language-model) | 厂商 / WICG | 浏览器 |
| 翻译 | `Translator`、`translate()` | [任务型模型接口](/parts/ai/task-models) | WICG | 浏览器 |
| 摘要与文本处理 | `Summarizer`、`Proofreader` 等任务型接口 | [任务型模型接口](/parts/ai/task-models) | WICG / 厂商 | 浏览器 |
| 本地格式化 | Known Formatters 类能力 | 机制（见[浏览器内建 AI](/parts/ai/)） | 厂商 | 浏览器 |

### 10. 密码学与身份

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 密码学 | Web Crypto：`crypto.getRandomValues()`、`SubtleCrypto`、`CryptoKey` | [Web Crypto](/parts/crypto/webcrypto) | W3C | 全端 |
| 身份认证 | Credential Management、Web Authentication（WebAuthn） | [身份与凭据](/parts/crypto/identity) | W3C | 混合 |
| 联合登录 | Federated Credential Management（FedCM） | [身份与凭据](/parts/crypto/identity)（子项） | WICG | 浏览器 |
| 一次性口令 | WebOTP Service | [身份与凭据](/parts/crypto/identity)（子项） | W3C | 浏览器 |

### 11. 安全模型

| 主题 | 关键接口与机制 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 来源隔离 | 同源策略、CORS、Origin 与 site 判定 | [安全模型](/parts/security/) | WHATWG / IETF | 全端 |
| 安全上下文 | Secure Contexts、Mixed Content | [安全模型](/parts/security/) | W3C | 全端 |
| 本地与内网访问 | Local Network Access、`targetAddressSpace`、`Access-Control-Allow-Private-Network`、`treat-as-public-address` | [本地与内网访问](/parts/security/lna) | WICG | 浏览器 |
| 权限查询 | Permissions API：`navigator.permissions`、`PermissionStatus` | [安全模型](/parts/security/) | W3C | 浏览器 |
| 嵌入权限 | Permissions Policy | [安全模型](/parts/security/) | W3C | 浏览器 |
| 用户操作前提 | User Activation、`navigator.userActivation` | [安全模型](/parts/security/) | WHATWG | 浏览器 |
| 内容执行策略 | Content Security Policy、Subresource Integrity | [安全模型](/parts/security/) | W3C | 全端 |
| DOM 注入防护 | Trusted Types、`TrustedHTML`、`TrustedScriptURL` | [Trusted Types](/parts/security/trusted-types) | W3C | 浏览器 |
| 跨源隔离 | COOP、COEP、CORP | [安全模型](/parts/security/) | WHATWG / W3C | 浏览器 |
| 第三方存储访问 | Storage Access API、Cookie 的 `SameSite` 与分区 | [广告与隐私](/parts/security/privacy)（子项） | WICG | 浏览器 |
| 广告与隐私沙箱 | Privacy Sandbox：Topics、Attribution Reporting、Private State Token、Shared Storage | [广告与隐私](/parts/security/privacy) | W3C / WICG | 浏览器 |
| 跨上下文通信 | `postMessage()` 的 origin 校验 | [消息通信](/parts/fundamentals/messaging) | WHATWG | 混合 |

### 12. 性能与观察

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 高精度时间 | High Resolution Time、`performance.now()`、`timeOrigin` | [性能时间轴与计时](/parts/performance/timeline) | W3C | 全端 |
| 自定义测量 | User Timing：`performance.mark()`、`measure()` | [性能时间轴与计时](/parts/performance/timeline) | W3C | 全端 |
| 统一时间轴 | Performance Timeline、`PerformanceEntry`、`PerformanceObserver` | [性能时间轴与计时](/parts/performance/timeline) | W3C | 浏览器 |
| 页面导航计时 | Navigation Timing、`PerformanceNavigationTiming` | [导航与资源计时](/parts/performance/navigation-resource) | W3C | 浏览器 |
| 资源请求计时 | Resource Timing、`PerformanceResourceTiming`、Server Timing | [导航与资源计时](/parts/performance/navigation-resource) | W3C | 浏览器 |
| 绘制体验指标 | Paint Timing、Largest Contentful Paint、Layout Instability | [核心体验指标](/parts/performance/web-vitals) | W3C | 浏览器 |
| 交互响应指标 | Event Timing（INP）、Long Tasks API、Long Animation Frames API | [核心体验指标](/parts/performance/web-vitals) | W3C | 浏览器 |
| 元素观察 | `MutationObserver`、`ResizeObserver`、`IntersectionObserver` | [元素观察](/parts/document/observers)（Resize/Intersection）、[DOM](/parts/document/DOM)（Mutation） | WHATWG / W3C | 浏览器 |
| 渲染时机与空闲调度 | `requestAnimationFrame()`、`requestIdleCallback()`、Prioritized Task Scheduling | [渲染时机与调度](/parts/performance/render-scheduling) | W3C / WICG | 浏览器 |
| 页面生命周期 | Page Visibility、`pageshow` / `pagehide`、freeze / resume、BFCache | [页面生命周期与 BFCache](/parts/performance/lifecycle-bfcache) | WHATWG / W3C | 浏览器 |
| 内存与资源压力 | `measureUserAgentSpecificMemory()`、Pressure API | 机制（见[性能与观察](/parts/performance/)） | W3C / WICG | 浏览器 |
| 资源加载调度 | Resource Hints（`preload`、`preconnect`、`modulepreload`、`prefetch`）、Priority Hints（`fetchpriority`、`importance`）、Speculation Rules | [加载提速：Hints 与预渲染](/parts/performance/loading-hints) | WHATWG / WICG | 浏览器 |

### 13. 服务端与运行时

| 主题 | 关键接口 | 正文 | 来源 | 跨端 |
| --- | --- | --- | --- | --- |
| 环境变量 | `process.env`、`Bun.env`、`Deno.env`、运行时 bindings | [运行时系统能力](/parts/server/runtime-apis) | 厂商 | 运行时 |
| 文件系统 I/O | `node:fs` / `node:fs/promises`、`Bun.file()`、`Deno.readTextFile()` | [运行时系统能力](/parts/server/runtime-apis) | 厂商 | 运行时 |
| 底层网络套接字 | `node:net`、`node:dgram`、`Bun.listen()`、`Deno.connect()`、Workers `connect()` | [运行时系统能力](/parts/server/runtime-apis) | 厂商 | 运行时 |
| 子进程管理 | `node:child_process`、`Bun.spawn()`、`Deno.Command` | [运行时系统能力](/parts/server/runtime-apis) | 厂商 | 运行时 |
| 运行时互操作 | WinterTC 对齐的 Fetch、Streams、URL、TextEncoder / Decoder、Web Crypto、`AbortController` | 机制（见[服务端与运行时](/parts/server/)） | Ecma | 全端 |

---

回到[总览](/parts/map/)查看分类地图与学习方法论。

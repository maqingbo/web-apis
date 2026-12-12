# Web API 知识地图

**本项目定位**：系统梳理现代 Web 平台与服务端运行时中的原生 API 体系、底层机制与跨端能力边界。

它是能力地图 —— 帮你建立结构、理清关联、看清能力边界；

不是入门教程，某个接口具体怎么写、demo 和示例，请以 MDN / 规范为准。

## 阅读方式：三类页面与标签

为了让你一眼看清每篇文章"讲到哪、为什么这么讲"，本站的页面分三种。每篇文章标题上方都有一枚**档位标签**：

<Tag type="t0" /> <Tag type="t1" /> <Tag type="t2" />

| 标签 | 这一页给你什么 | 适合问它的问题 |
| --- | --- | --- |
| T0 分组总览 | 一个能力域的入口：列出这一域有哪些 API、彼此如何配合，帮你在深入前先搭起结构。 | 这个域都包含哪些能力？谁和谁该一起看？ |
| <div style="white-space:nowrap">T1 能力地图（主体）</div> | 单个 API 族的导航：讲清它是什么、能在哪种运行环境使用、与相邻 API 的取舍与边界。本站不逐方法铺陈用法，具体调用示例请配合 MDN 与规范原文。 | 该不该用它？在 Worker / 服务端能用吗？边界和坑在哪？ |
| T2 深度专题 | 只对少数被广泛依赖或机制复杂的 API（如 Streams、Service Worker、WebGL）展开：讲底层机制、设计取舍与常见陷阱。 | 它内部怎么运转？为什么这样设计？怎么不踩坑？ |

:::tip 说明
T0 / T1 / T2 是本站为了便于浏览自己定的导航档位，只描述内容类型，不代表文章质量高低，也不代表写作进度。
:::

## 什么是 Web API？（边界划分）

**API（Application Programming Interface）** 描述软件组件之间如何交互——它只定义“能调用什么、传入什么、返回什么”，而不暴露底层实现。

在现代 JavaScript 开发中，我们写下的代码实际由两部分能力共同驱动：

- **ECMAScript（语言核心）**：JavaScript 语法与内建对象（如 `Promise`、`Map`、`ArrayBuffer`、`Intl`），由 Ecma 委员会制定。
- **Web API（宿主环境能力）**：由运行环境（浏览器或服务端运行时）额外注入的接口（如 `DOM`、`Fetch`、`Streams`、`WebCrypto`）。

区分两个常见误区：

1. **告别过时的 “BOM” 概念**：早期教程常用“ECMAScript + DOM + BOM”概括前端 JS，但 BOM（`window`、`location`、`history` 等）并非一份统一规范，现代体系已将它们拆解并归入各自的正式 Web 标准中。
2. **区别于第三方网络 API**：GitHub API、地图 API 或支付接口属于远程业务服务，需借助 `Fetch` 或 `WebSocket` 等原生 Web API 进行通信，不属于平台原生能力。

## 底层运作：从纸面规范到 JS 对象

一个 Web API 并不是直接写出来的 JS 函数，它从标准定义到最终可被调用，通常经过四层转化：

| 层级                   | 核心职责                               | 典型表现                               |
| :--------------------- | :------------------------------------- | :------------------------------------- |
| **1. 标准规范**        | 定义概念、处理算法、安全限制与状态流转 | WHATWG / W3C 等官方规范文档            |
| **2. Web IDL**         | 描述接口签名、参数类型及跨语言绑定规则 | 决定方法返回 `Promise` 还是触发事件    |
| **3. 引擎与宿主实现**  | 底层系统级编码实现规范要求的行为       | 浏览器或运行时用 C++ / Rust / Zig 编写 |
| **4. JavaScript 绑定** | 将底层能力挂载到全局对象上供开发者调用 | `window.fetch`、`globalThis.crypto` 等 |

**多对多协作关系：** 一份规范往往包含多个接口（例如 Fetch 规范同时定义了 `fetch()`、`Request`、`Response` 和 `Headers`）；而一个高阶 API 也常依赖多项底层规范：

```text
Fetch ──────────> Request / Response ──> Streams / Blob
Service Worker ─> Fetch 事件 ──────────> Cache Storage
MediaStream ────> MediaRecorder ───────> Blob
WebRTC ─────────> MediaStream / RTCDataChannel
Canvas ─────────> ImageBitmap / Blob
```

## 标准从哪里来？

Web 平台标准由多个国际组织按领域分工维护，同时包含孵化提案与厂商扩展：

- **[WHATWG](https://whatwg.org)**：维护 `HTML`、`DOM`、`Fetch`、`URL`、`Streams`、`Storage`、`WebSockets` 等 Living Standards（持续演进的活标准）。
- **[W3C](https://w3.org)**：发布 `WebRTC`、`Web Audio`、`Web Crypto`、`IndexedDB`、`Pointer Events`、`Web Authentication` 等正式标准与草案。
- **[WICG](https://wicg.io)**：W3C 旗下的孵化器社区组，用于孵化新的 Web 平台实验性能力（如 `File System Access`、`WebBluetooth`），提案成熟后才会进入正式标准轨道。
- **[Ecma TC39](https://tc39.es)**：维护 `ECMAScript` 语言标准。虽不直接负责浏览器 API，但其内建能力（如 `Promise`、`ArrayBuffer`）是 Web API 运转的基础。
- **[Ecma TC55 (WinterTC)](https://wintertc.org)**：同样隶属于 Ecma，负责制定非浏览器服务端 JS 运行时的最小公共 Web API 互操作标准。
- **[IETF](https://ietf.org)**：维护 `HTTP`、`WebSocket` 协议、`QUIC` 等底层互联网传输协议标准。
- **[Khronos Group](https://khronos.org)**：维护 `WebGL` 等底层图形与硬件加速标准。

> 标准状态与实验性提案会持续演进，因此本文不维护某一静态时点的完整规范数量。查阅具体 API 时，请以对应官方规范、MDN 兼容性数据（BCD）及目标运行时的实际实现状态为准。

## 执行环境/宿主环境（Host Environment）

学习任何一个 API 前，**首要动作是确认它在哪种全局作用域（`globalThis`）中可用**。同名接口在不同环境中可能表现不同，甚至完全不存在（对应规范中的 `[Exposed]` 标记）。

### 1. 浏览器端执行环境

| 执行环境             | 定位与主要用途                        | 典型可用能力                               |
| :------------------- | :------------------------------------ | :----------------------------------------- |
| **`Window`**         | 页面主线程与用户界面交互              | DOM、CSSOM、History、Web Storage、Canvas   |
| **Dedicated Worker** | 单个页面的后台多线程计算（不阻塞 UI） | Fetch、Streams、IndexedDB、WebCrypto       |
| **Shared Worker**    | 多个同源页面共享的后台通信线程        | 跨标签页消息通信、共享网络连接             |
| **Service Worker**   | 独立于页面的网络代理与离线缓存层      | 拦截 Fetch 事件、Cache Storage、Push 推送  |
| **Worklet**          | 嵌入渲染或音频管线的超轻量级钩子      | `AudioWorklet`（音频处理）、`PaintWorklet` |

### 2. 服务端与边缘运行时（兼容 Web 标准）

随着 **WinterTC (Ecma TC55)** 互操作标准的推进，**Node.js、Deno、Bun、Cloudflare `workerd`** 等非浏览器运行时也原生实现了大量核心 Web API（如 `fetch`、`Streams`、`WebCrypto`、`WebSocket`、`URL`），但**不包含**依赖图形界面的 `DOM`、`Window` 或 `WebAudio`。

## 全景图与能力目录

### 1. 标准源头与跨端能力全景图

![Web API 分类整理全景图](./WebAPIS.png)

### 2. 按使用场景划分的 13 大分类

:::tip 提示
分类旨在建立结构化的学习路径，实际开发中各模块经常交叉组合使用。
:::

| 领域                                   | 主要内容                                                                                                                                                                                                                     |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [基础与数据模型](/parts/fundamentals/) | 执行环境、事件循环、事件（EventTarget）、定时器、URL、取消操作（AbortController）与通用数据类型；字节与流（ArrayBuffer/TypedArray、Blob/File、文本编解码、Streams、structuredClone、文件系统能力），WebAssembly 作字节码子项 |
| [文档与界面](/parts/document/)         | DOM、HTML、Web Components、Shadow DOM、CSSOM、视图窗口与页面交互，含 Web Animations 与 View Transitions                                                                                                                      |
| [网络与数据传输](/parts/getData/)      | Fetch、XMLHttpRequest、WebSocket、SSE（EventSource）、WebTransport、FormData 与请求生命周期；WebRTC 的连接与信令侧、Payment Request 结算子项                                                                                 |
| [数据存储与缓存](/parts/storage/)      | Web Storage、IndexedDB、Cache API、Cookie 管理和存储配额管理                                                                                                                                                                 |
| [图形与渲染](/parts/draw/)             | Canvas 2D、OffscreenCanvas、SVG、WebGL、WebGPU、图像数据处理与 WebXR（沉浸式 AR/VR；元素动画见文档与界面）                                                                                                                                        |
| [音视频与语音](/parts/av/)             | 媒体元素（Audio/Video）、MediaStream、Web Audio、WebCodecs、媒体录制与 Web Speech；WebRTC 的媒体轨道侧                                                                                                                       |
| <div style="white-space:nowrap">[并发、后台与推送](/parts/workers/)</div>    | Web Worker、Service Worker、Worklet、SharedArrayBuffer、Atomics、线程间通信，Notification / Push / Background Sync，及 Web App Manifest 与应用化（安装 / 离线 / 快捷方式）                                                                                                        |
| [设备与传感器](/parts/device/)         | 地理位置、剪贴板、屏幕唤醒、传感器（方向/加速度）和外部硬件访问（Bluetooth/USB/Serial）                                                                                                                                      |
| [浏览器内建 AI](/parts/ai/)            | 设备端语言模型与提示接口、模型下载与可用性、结构化输出、翻译、摘要与校对（接口仍在演进，以各浏览器发布说明为准）                                                                                                             |
| [密码学与身份](/parts/crypto/)         | Web Crypto（加密、摘要、签名与密钥管理）、WebAuthn 与 Credential Management                                                                                                                                                  |
| [安全模型](/parts/security/)           | 同源策略、CORS、安全上下文、权限模型（Permissions Policy）、用户激活与广告隐私防护（Topics / Attribution Reporting / Private State Token / Shared Storage）                                                                                                                                                         |
| [性能与观察](/parts/performance/)      | Performance Timeline、各类 Observer API（Intersection/Resize/Mutation）和用户体验指标                                                                                                                                        |
| [服务端与运行时](/parts/server/)       | 环境变量、文件系统 I/O、底层网络套接字（TCP/UDP Sockets）、子进程管理和运行时互操作标准（WinterTC）                                                                                                                          |

上述分类归入**四大块**，侧边栏也按同样顺序分组：

- **基础**：基础与数据模型——事件、流、字节与内存表示、取消与克隆，是理解其余能力的前提。
- **核心能力**：文档与界面、网络与数据传输、数据存储与缓存、图形与渲染、音视频与语音、并发·后台·推送、设备与传感器、浏览器内建 AI——面向使用场景的并列能力域。
- **安全与观测**：密码学与身份、安全模型、性能与观察——「密码学与身份」提供加密与凭据这两类可调用能力；「安全模型」是作用在所有能力之上的透镜，规定某个 API 能不能用、需要什么前提；「性能与观察」度量它跑得怎么样。
- **平台扩展**：服务端与运行时——浏览器之外的 JavaScript 运行时，与本文「执行环境」一节对应。

### 3. API 总索引

同一个 API 常常出现在多个领域的地图里。**[API 总索引](/parts/map/api-index)** 按能力领域汇总所有接口，标明详细讲解位于哪一篇、由哪个标准组织制定、以及能否在服务端运行时使用，并统一了本站的几组用词。查某个 API 该读哪一栏时，从那里开始。

## 方法论：学习一个 API 的 7 个核心问题

与其孤立地死记硬背属性和方法，不如在学习每个新 API 时按以下清单逐一拆解，可事半功倍：

1. **定位与替代**：它解决什么核心痛点？与已有 API 是替代、补充还是依赖关系？
2. **宿主作用域**：它暴露在 `Window`、Worker 还是服务端运行时中？（查看 `[Exposed]` 范围）
3. **异步与取消模型**：它采用同步返回、Promise、事件监听还是 Streams 流？如何通过 `AbortSignal` 中断？
4. **安全前提**：是否强制要求 HTTPS 安全上下文（Secure Context）、用户显式授权或用户激活（User Activation）？
5. **策略限制**：受同源策略（SOP）、CORS、CSP 或 Permissions Policy 的哪些约束？
6. **资源生命周期**：使用完毕后是否需要手动关闭、释放或销毁（如 `revokeObjectURL`、关闭流或硬件连接）以防内存泄漏？
7. **兼容性与降级**：目标浏览器与服务端运行时的支持度如何？不支持时的优雅降级方案是什么？

## 参考资料

- [Web API 接口参考 - MDN](https://mozilla.org)
- [JavaScript 技术概览 - MDN](https://mozilla.org)
- [Web IDL Standard - WHATWG](https://whatwg.org)
- [HTML Living Standard - WHATWG](https://whatwg.org)
- [WinterTC (Ecma TC55) 规范主页](https://wintertc.org)

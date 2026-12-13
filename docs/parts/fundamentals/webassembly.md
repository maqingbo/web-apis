---
tier: T1
---

# WebAssembly

有些活儿 JavaScript 跑不动：想跑游戏、做视频编解码、上 CAD、算加密，要么慢得不能用，要么根本做不了；直接加载别处编译的原生机器码又既不安全、也不跨平台。Web 需要一条"接近原生速度 + 能复用非 JS 代码 + 关在沙箱里安全运行"的路。

这条路分两步。2013 年 Mozilla 先用 **asm.js**——把 JS 写成可被引擎高度优化的低级子集，证明浏览器跑出接近原生性能可行。WebAssembly 在此之上做成真正的**二进制字节码格式**（2015 年多厂商协作、2017 年主流浏览器落地）：比源码形式的 asm.js 更小更快、语言无关（C/C++/Rust/Go 都能编进来），并以一块强类型**线性内存**和 JS 交换数据——所以它和 `ArrayBuffer`、TypedArray 是同一套内存思路（见[字节与内存](/parts/fundamentals/memory)）。

**今天你通常会在这些地方用到它：**

- **编解码**：视频（H.265/AV1）、图片、音频 codec 跑在 Wasm 里。
- **图像 / 视频处理**：OpenCV.js 一类做滤镜、识别、美颜。
- **游戏与物理**：box2d、仿真、模拟器等把原生引擎搬进浏览器。
- **设计 / CAD 工具**：如 Figma 这类把 C++ 核心编译成 Wasm 的重交互应用。
- **加解密 / 压缩**：zstd、各类哈希与密码库。
- **嵌入式库 / 数据库**：SQLite over Wasm、SQL 解析器等。
- **跨端复用**：同一份字节码在浏览器和服务端运行时里跑同一算法。
## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 编译与实例化 | `WebAssembly.compile()`、`instantiate()`、`instantiateStreaming()`、`Module`、`Instance` | 把 `.wasm` 字节码编译成模块、实例化成可调用的导出函数 |
| 内存与表 | `WebAssembly.Memory`、`Table`、`Global` | Wasm 与 JS 之间共享的线性内存与函数引用表 |
| JS 互操作 | 导出/导入函数、与 TypedArray 共享线性内存 | 两边互传数据与控制：导入 JS 能力、导出 Wasm 函数给 JS 调 |

> 完整接口与用法见 [MDN WebAssembly](https://developer.mozilla.org/zh-CN/docs/WebAssembly)。

## 宿主作用域

- **Window**：可用。
- **Worker**：Dedicated / Shared / Service Worker 都能用——Wasm 不依赖 DOM，常配合[并发、后台与推送](/parts/workers/)把重计算放到后台线程。
- **服务端运行时**：Node、Deno、Bun、workerd 原生支持（见[服务端与运行时](/parts/server/)）。这是 Wasm 相对多数浏览器 API 的最大优势：同一份字节码能在浏览器和服务端复用。
- **限制**：Wasm 内部不能直接调 DOM 或宿主 API，需要得由 JS 注入导入函数。

## 异步与取消

`compile()` / `instantiate()` / `instantiateStreaming()` 返回 Promise；对已编译好的 `Module` 可同步 `new Instance()`。`instantiateStreaming()` 边下载边编译，给它带 `AbortSignal` 的 `Request` 即可取消下载；已实例化的模块没有取消语义。

## 安全与权限边界

- **沙箱**：只能访问自己的线性内存，越不过去碰宿主内存或 DOM。
- **CSP**：实例化需页面放行 `wasm-unsafe-eval`，否则跑不起来。
- **来源信任**：`.wasm` 等同可执行代码，须来自可信来源；跨源取字节码受 CORS 约束。

## 生命周期与资源释放

`Memory` 只能 `grow()` 变大、不能缩回，峰值内存持续占用。`Module` / `Instance` 随作用域被回收，没有显式 `close`。`Memory`、`ArrayBuffer` 可作为 transferable 在线程间转移，转走后原线程不再可用。

## 选型边界与兼容性

- **适合**：CPU 密集计算、复用现有 C/C++/Rust 库、需要浏览器与服务端跑同一套算法。
- **不适合**：频繁读写 DOM、要在 JS 与 Wasm 间大量传复杂对象（序列化开销会吃掉收益）、逻辑本身简单（白白增加体积和启动成本）。
- **互操作成本**：传数字快，传字符串/对象要拷进线性内存，设计接口时尽量减少跨边界调用。
- **兼容性**：现代浏览器普遍支持，主要服务端运行时也支持；WasmGC、Threads 等特性以 BCD 和目标运行时为准。

## 生态与常见上层库

裸写 Wasm 很少，通常靠工具链产出：

| 工具 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| Emscripten | C/C++ → Wasm，并生成对接 JS / 浏览器 API 的胶水层 | 移植现成的 C/C++ 库 |
| wasm-bindgen / WasmPack | Rust ↔ Wasm ↔ JS 的类型安全互操作 | 用 Rust 写、要频繁和 JS 对象交互 |
| AssemblyScript | TypeScript 语法子集 → Wasm | 前端同学用熟悉语法直接产出 Wasm |

> 都是对接原生 WebAssembly 接口的工具链 / 绑定层，非独立 API 族。

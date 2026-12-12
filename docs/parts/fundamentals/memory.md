---
tier: T1
---

# 字节与内存

Web 最早只会搬文字：页面、表单、JSON，全是字符串。可一旦要处理真正的二进制——往 GPU 传顶点、收一段网络流、读一个上传的文件、跟 WebAssembly 交换内存——字符串和普通数组就顶不住了。字符串是 UTF-16，硬拿来存字节既占地方、又会在编码转换时悄悄改坏数据；普通 `Array` 装的是装箱后的浮点数，既没有固定的内存布局，也没法把一大块原始数据“零拷贝”交给底层接口。于是需要一层专门管**原始字节**的能力。

`ArrayBuffer` 和它上面的视图就是为这个空档出现的。它最初是随 **WebGL** 一起被设计出来的（约 2011 年），目的很具体——让 JS 能高效地给 GPU 喂定长的数值数组；随后被 WHATWG / ECMAScript 吸收进语言标准，成为今天所有二进制处理的底座。它的核心思路是把“数据本身”和“怎么解释数据”拆开：`ArrayBuffer` 是一段固定长度的原始字节，本身不能读写；TypedArray（按 int8、float32… 类型）和 `DataView`（按偏移和字节序）是盖在它上面的**视图**，决定你怎么看这段字节。再往后，Fetch / XHR 的二进制响应、`Blob`/`File`、WebAssembly 的线性内存、乃至 `SharedArrayBuffer` 的多线程共享，都复用的 Buffer + 视图，而不是各造一套二进制表示。

```
# 这个分类可以帮助你了解 ArrayBuffer 在 JS 数据类型中的位置

JavaScript 数据类型
│
├─ 原始类型 primitive（7 个，不可变、按值比较）
└─ 对象类型 object（引用、可挂属性）
   ├─ 普通对象   Object
   ├─ 函数       Function           （函数也是对象：typeof fn === 'function'）
   ├─ 数组       Array              （也是对象：typeof [1] === 'object'）
   ├─ 集合       Map / Set
   ├─ 二进制与结构化
   │  ├─ ArrayBuffer / SharedArrayBuffer （拥有字节的容器，二选一，并列关系，非父子关系）
   │  ├─ DataView / TypedArray 家族      （解释字节的视图，不拥有数据）
   ├─ 日期与正则
   ├─ 异步
   ├─ 错误
   └─ 元编程
```

**今天你通常会在这些地方碰到它：**

- **解析二进制协议 / 文件格式**：`fetch` 取回 `ArrayBuffer`，用 `DataView`、`Uint8Array` 按偏移逐字段读——PNG 头、protobuf、自定义协议都靠它。
- **给 GPU 喂数据**：WebGL / WebGPU 的顶点坐标、纹理、uniform 都是 `Float32Array` / `Uint8Array`，这正是它最初被造出来的用途。
- **逐像素处理图像**：`ImageData.data` 就是一块 `Uint8ClampedArray`，滤镜、抠图、Canvas 取色都在读写它。
- **音频采样**：Web Audio 的 `AudioBuffer` 把 PCM 放在 `Float32Array` 上。
- **跟 WebAssembly 交换内存**：Wasm 的线性内存本质是一块 `ArrayBuffer`，两边用 TypedArray 看同一批字节。
- **加解密**：Web Crypto 的输入输出几乎全是 `Uint8Array` / `ArrayBuffer`。
- **跨线程传大数据**：Worker 间用 `postMessage(…, [buffer])` 把 `ArrayBuffer` 零拷贝转移，或用 `structuredClone` 深拷贝。
- **多线程共享**：`SharedArrayBuffer` + `Atomics` 让多个 Worker 读写同一块内存做并行计算与同步（需跨源隔离）。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 原始字节（拥有数据） | `ArrayBuffer`、Resizable ArrayBuffer、`ArrayBuffer.prototype.slice()` | 装原始字节的一块内存容器，本身不能直接读写，得靠视图 |
| 视图（不拥有数据） | TypedArray 家族（`Uint8Array`、`Float32Array` 等）、`DataView` | 盖在 buffer 上解释字节：TypedArray 按类型看，`DataView` 按偏移 / 字节序逐字节读写 |
| 复制与转移 | `structuredClone()`、transferable objects、`postMessage(…, [transfer])` | 深拷贝复杂对象；或把 buffer 所有权零拷贝转给另一线程（转走后原引用变 detached） |
| 共享内存（机制） | `SharedArrayBuffer`、`Atomics` | `SharedArrayBuffer` 是另一种可跨线程共享的容器，`Atomics` 在其上做原子读写与同步（需跨源隔离） |

> 完整接口与用法见 [MDN ArrayBuffer](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer)。

## 宿主作用域

- **Window**：全部可用。
- **Worker**：可用，是 TypedArray/结构化克隆的主战场（跨线程传大数组靠 transfer 而非拷贝）。
- **服务端运行时**：`ArrayBuffer`、TypedArray、`structuredClone` 在 Node / Deno / Bun / workerd 均原生支持。
- **例外**：`SharedArrayBuffer` 要求页面处于**跨源隔离**（COOP/COEP）状态，否则构造即被拒。

## 异步与取消

基本都是**同步**操作：建 buffer、读写视图、`structuredClone` 都立即返回。唯一的"等待"语义在共享内存——`Atomics.wait()` 能让线程挂起直到被唤醒，但**主线程禁止调用**（只在 Worker 里用）。无 AbortSignal 概念。

## 安全与权限边界

`ArrayBuffer` / TypedArray 本身无安全上下文要求。`SharedArrayBuffer` 被强绑**跨源隔离**，是为缓解 Spectre 一类侧信道而设的前提。`structuredClone` 不能克隆函数、DOM 节点等，遇到会抛 `DataCloneError`。

## 生命周期与资源释放

buffer 随作用域被 GC，无显式释放；但**大 `ArrayBuffer` 被长生命周期闭包引用**是常见内存占用点。作为 transferable 转移后，原引用会 **detached**（长度变 0、再读写抛错），这是"传过去就别忘了这边已经空了"的典型坑。Resizable ArrayBuffer 可缩可放，注意 resize 会使旧视图失效。

## 选型边界与兼容性

- **要原始字节 / 定长数值数组 / 对接二进制协议或 Wasm**：`ArrayBuffer` + TypedArray。
- **混合结构、需控制字节序**：`DataView`；**同类型大批量数值**：TypedArray（更快、可用 SIMD）。
- **不透明的大块二进制 + MIME 标签**：改用 `Blob`（见 [Blob 与文件](/parts/fundamentals/blob-file)），别硬用 ArrayBuffer。
- **跨线程复制/转移**：`structuredClone` 深拷贝，或把 buffer 作为 transferable 零拷贝移交。
- **流式处理字节**：交给 [Streams](/parts/fundamentals/streams) 的 BYOB 模式。
- **兼容性**：核心类型全端支持；`SharedArrayBuffer` 受跨源隔离限制，细节以 BCD 为准。

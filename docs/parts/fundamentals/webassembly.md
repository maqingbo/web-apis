---
tier: T1
---

# WebAssembly

WebAssembly（Wasm）是一种可移植的**二进制字节码格式**及其 JavaScript 接口（`WebAssembly.Module`、`WebAssembly.Instance`、`Memory`、`Table`）。C/C++/Rust/Go 等语言可编译为 `.wasm`，在浏览器或服务端运行时内以接近原生的速度执行，常用于编解码器、图像/视频处理、游戏与复杂计算。它围绕的是"字节与线性内存"，因此作为[二进制数据与文件](/parts/fundamentals/binary)下的子项，与 TypedArray 共享同一套内存模型。

## 主要接口

下面的地图表示本主题计划覆盖的知识范围，不代表每一项都已经有独立文章。

| 主题 | 接口 | 作用 |
| --- | --- | --- |
| 编译与实例化 | `WebAssembly.compile()`、`instantiate()`、`WebAssembly.Instance` | 加载并实例化模块，取得导出函数 |
| 内存与表 | `WebAssembly.Memory`、`WebAssembly.Table`、`WebAssembly.Global` | 在线性内存与函数表之间桥接 JS 与 Wasm |
| 流式编译 | `WebAssembly.streamingInstantiate()` | 边下载边编译大型模块 |
| JS 互操作 | 导出/导入函数、`TextDecoder`/TypedArray 读写内存 | 与 JavaScript 交换数据与控制 |

## 边界

- Wasm 是一种**编译目标与运行时桥**，并非浏览器注入的宿主 API 族，因此不单列分类，只作为字节与内存能力的一部分。
- 与服务端运行时的关系见[服务端与运行时](/parts/server/)。

## 相关专题

- [二进制数据与文件](/parts/fundamentals/binary)
- [平台基础](/parts/fundamentals/)
- [图形与渲染](/parts/draw/)

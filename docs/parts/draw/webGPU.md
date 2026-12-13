---
tier: T1
---

# WebGPU

WebGL 沿用了几十年前的固定管线抽象，要表达现代 GPU（显式资源、可编程管线、并行计算）越来越别扭，也更吃驱动兼容的历史包袱。**WebGPU** 面向现代 GPU 架构（映射到 Vulkan/Metal/D3D12），让你**显式描述**缓冲区、纹理、管线状态与命令提交，既做渲染也做**通用 GPU 计算（compute shader）**。能力更强，但抽象更贴近硬件、学习与工程成本也更高，且支持度仍在铺开。

**今天你通常会在这些地方用到它：**

- **大规模并行计算**：物理模拟、图像处理、端侧推理的 GPU 计算。
- **海量点线面 / 复杂符号化渲染**：超出 WebGL 舒适区的图形负载。
- **地形、三维建筑、粒子**：需要更现代资源模型的场景。
- 需要 compute + render 在同一管线里协作的新应用。

## 主要接口

| 阶段 | 接口与对象 | 用来干什么 |
| --- | --- | --- |
| 入口与适配器 | `navigator.gpu`、`GPUAdapter` | 检测 WebGPU 并选择 GPU 适配器 |
| 设备 | `GPUDevice`、`GPUQueue` | 创建资源、管线并提交命令 |
| 画布配置 | `GPUCanvasContext`、`configure()` | 把 Canvas 接到 GPU 设备与纹理格式 |
| 数据资源 | `GPUBuffer`、`GPUTexture`、`GPUSampler` | 保存顶点/索引/统一变量/图像与采样状态 |
| 着色器 | `GPUShaderModule`、WGSL | 编写顶点、片元与计算着色器 |
| 渲染管线 | `GPURenderPipeline`、bind group、pipeline layout | 描述固定渲染状态与着色器资源绑定 |
| 命令编码 | `GPUCommandEncoder`、`GPURenderPassEncoder`、`GPUComputePassEncoder` | 记录渲染或计算命令 |
| 错误与恢复 | error scope、`device.lost`、uncaptured error | 处理验证错误、设备丢失与恢复 |

> 完整接口见 [MDN WebGPU API](https://developer.mozilla.org/zh-CN/docs/Web/API/WebGPU_API)；着色器用 **WGSL** 而非 GLSL。

## 宿主作用域

- **Window**：可用。
- **Worker**：有限且随浏览器不同，配合 `OffscreenCanvas` 使用时需能力检测。
- **服务端运行时**：非浏览器内置（Deno 等通过三方绑定另实现）。

## 异步与取消

`requestAdapter()`、`requestDevice()` 返回 Promise；命令通过 encoder **同步记录**、`queue.submit()` 一次性提交后由 GPU 异步执行，读回结果（`mapAsync`）是异步的。没有 `AbortSignal`，异常与设备丢失靠 error scope 与 `device.lost` 处理。

## 安全与权限边界

- **需要安全上下文（HTTPS）**。
- 受同源/跨源资源限制；纹理上传遵循与其它 GPU API 相同的图片可访问规则。
- 不同设备的 `limits` 与 `features` 不同，**不能把开发机能力当最低基线**。

## 生命周期与资源释放

- 资源不会自动回收：`GPUBuffer`/`GPUTexture` 等要显式 `destroy()`。
- 必须处理**设备丢失**（`device.lost`）并重建资源与管线。
- 验证错误集中在 error scope 里捕获，别依赖控制台。

## 选型边界与兼容性

- **需要计算着色器、更大规模或更现代资源模型且能接受兼容性成本**：WebGPU。
- **普通二维地图 / 稳妥生态**：成熟度更高的 [Canvas 2D](/parts/draw/canvas) 或 [WebGL](/parts/draw/webgl) 往往更合适。
- **WebGPU 不是 WebGL 的语法升级**——着色器语言、资源绑定、命令模型都不同，不能平移代码。
- **兼容性**：支持面仍在扩大，务必先检测 `navigator.gpu` 并准备 WebGL/Canvas 降级路径。

> 地图投影、瓦片调度、要素索引与拾取，WebGPU 也不提供，仍需应用或上层引擎实现。

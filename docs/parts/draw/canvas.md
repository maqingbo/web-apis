---
tier: T1
---

# Canvas 2D

在 Canvas 之前，网页要画一条自由曲线、做一张动态图或处理一张照片的像素，只能靠一张张 `<img>` 拼、用 Flash 插件，或者把矢量塞进VML/SVG再截图——既重又难控。**Canvas 2D**（最早由 Apple 提出、约 2004 年进入 Web 标准）给了一块可以逐像素直接涂写的画布：JavaScript 拿到 `CanvasRenderingContext2D`，不断发出画线、填充、贴图命令，浏览器把结果光栅化成位图，**不再为每个图形保留 DOM 节点**。代价是画完就没有"对象"了——命中测试、图层管理、重绘策略都得你自己维护。

**今天你通常会在这些地方用到它：**

- **数据可视化 / 图表**：大量点、线、柱需要每帧更新。
- **地图矢量与瓦片渲染**：把要素、注记、栅格瓦片画到屏幕上。
- **图像编辑与滤镜**：像素级处理、裁剪、合成海报。
- **游戏与动画**：高频重绘的 2D 场景。
- **摄像头 / 视频帧处理**：把视频帧画进画布再分析。
- **导出图片**：`toBlob()` / `toDataURL()` 把绘制结果变成可下载文件。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 画布与上下文 | `HTMLCanvasElement`、`getContext('2d')`、`CanvasRenderingContext2D` | 取得画布并拿到 2D 绘制入口 |
| 路径与形状 | `beginPath()`、`moveTo()`、`lineTo()`、`arc()`、`Path2D`、`fill()`、`stroke()` | 描述并填充/描边一条路径 |
| 坐标变换 | `translate()`、`rotate()`、`scale()`、`transform()`、`DOMMatrix` | 改变绘制坐标系，做平移缩放旋转 |
| 文本 | `fillText()`、`strokeText()`、`measureText()`、`TextMetrics` | 在画布上排版文字 |
| 图像与像素 | `drawImage()`、`createPattern()`、`getImageData()`、`putImageData()` | 贴图、平铺、直接读写 RGBA 像素 |
| 状态管理 | `save()`、`restore()`、裁剪、`globalAlpha`、阴影、`filter`、合成模式 | 用状态栈组织复杂绘制 |
| 导出与媒体 | `toBlob()`、`toDataURL()`、`captureStream()` | 导出图片或转成媒体流 |

> 完整接口与用法见 [MDN Canvas 2D API](https://developer.mozilla.org/zh-CN/docs/Web/API/Canvas_API/Tutorial)。本页不写可运行示例。

## 宿主作用域

- **Window**：可用。
- **Worker**：不能在 Worker 里操作 DOM `<canvas>`；要用 `OffscreenCanvas` 才有 2D 上下文（见 [OffscreenCanvas](/parts/draw/offscreenCanvas)）。
- **服务端运行时**：浏览器 API 本体不随 Node/Deno 提供；`node-canvas` 等三方库另行实现。

## 异步与取消

绘制命令**同步**写进当前帧的显示列表，浏览器在下一帧统一光栅化；`getImageData()`、`putImageData()` 同步阻塞主线程，大画布上会明显卡顿。只有 `toBlob()` 是异步回调。没有 `AbortSignal` 概念——动画靠 `requestAnimationFrame()` 驱动，停止即不再请求新帧。

## 安全与权限边界

- **不需要安全上下文**，普通 HTTP 页面即可用。
- **跨源图片会污染画布**：从别处加载的 `<img>`/视频若没有正确的 CORS 响应头，画布变为 *tainted*——仍能显示，但调用 `getImageData()`、`toBlob()`、`toDataURL()` 会抛 `SecurityError`。加载远程图请设置 `crossOrigin="anonymous"` 并确保服务端返回 CORS。
- 像素里若混入受 DRM 保护的视频帧，同样读不出来。

## 生命周期与资源释放

画布内存约 `宽 × 高 × 4` 字节，高分屏下尺寸翻倍会成倍吃内存。要提前释放，把 `canvas.width = canvas.height = 0` 并丢弃引用；页面里堆大量历史画布而不回收是常见泄漏源。`Path2D`、`ImageData` 随作用域回收即可。WebGL 上下文丢失（若同一页面还开着 GPU 画布）需另做恢复。

## 选型边界与兼容性

- **对象数量大、更新频繁、只需像素结果**：Canvas 2D。
- **需要逐个图形挂事件/样式/无障碍、元素不多**：改用 [SVG](/parts/draw/svg)。
- **海量几何、3D、GPU 计算**：改用 [WebGL](/parts/draw/webgl) / [WebGPU](/parts/draw/webGPU)。
- **兼容性**：全平台浏览器一致支持，是最稳的二维绘制底座。

## 生态与常见上层库

下面这些库封装 Canvas/SVG/WebGL 的绘制，用来省去自己维护对象模型、投影与命中的工作；它们是**非标准上层库、不占独立正文页**。

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| OpenLayers | 2D Web GIS 地图库，封装瓦片、投影、矢量要素与 Canvas/WebGL/SVG 多渲染器 | 做地图 / 地理应用，需要瓦片调度、地理投影、矢量交互而不想裸写 Canvas |
| Leaflet | 轻量地图库，默认 DOM/SVG 渲染、插件生态大 | 以瓦片底图 + 标记为主、追求体积小的地图 |
| Konva | 在 Canvas 上加保留模式场景图、事件、图层 | 需要交互式 2D 图形编辑/画板类应用 |
| Fabric.js | Canvas 对象模型 + 图形选择/变换/序列化 | 图片编辑器、可拖拽成品的画布类工具 |

> 地图类库把坐标转换、图层与拾取都替你做了，但底层仍受上面 Canvas 的像素与 tainted 规则约束；投影与数据组织仍需你在应用层设计。

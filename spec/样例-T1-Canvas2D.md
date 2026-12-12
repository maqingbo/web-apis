# Canvas 2D（T1 能力地图档 · 样例）

<!-- spec/ 样例，演示 T1模板.md 填好后的效果；未进 docs/。特点：这是默认档，约 1.5–3.5KB（含生态节），答清适用到的 7 问 + 边界，不贴可运行 demo，末尾带新增的「生态与常见上层库」节。 -->

Canvas 2D 是基于像素的立即模式绘图接口：JS 向 `CanvasRenderingContext2D` 发出绘制命令，浏览器不为图元保留 DOM 节点，因此命中测试、交互状态与重绘策略都得由应用自己维护。适合数量中等、需要频繁重绘的点 / 线 / 面 / 标签 / 栅格图层。

> **类比**：像**黑板 + 粉笔**——画上去只留下像素，画布不记得"我画了哪些图形"；要改一个元素，往往得擦掉重画。对比 DOM/SVG 更像**贴纸**，每个图形都是可单独点选的物件。

## 主要接口

| 领域 | 接口与方法 |
| --- | --- |
| 画布与上下文 | `HTMLCanvasElement`、`getContext('2d')`、`CanvasRenderingContext2D` |
| 路径与形状 | `Path2D`、`beginPath()`、`moveTo()` / `lineTo()` / `arc()`、`fill()` / `stroke()` |
| 坐标变换 | `translate()` / `rotate()` / `scale()` / `transform()`、`DOMMatrix` |
| 文本 | `fillText()` / `strokeText()`、`measureText()` |
| 图像 | `drawImage()`、`createPattern()`、`getImageData()` / `putImageData()` |
| 状态与导出 | `save()` / `restore()`、裁剪 / 合成 / 滤镜；`toBlob()` / `toDataURL()` |

> 完整接口与逐方法用法见 [MDN Canvas API](https://developer.mozilla.org/zh-CN/docs/Web/API/Canvas_API)。

## 宿主作用域

- **Window**：`HTMLCanvasElement` 需挂在 DOM 上。
- **Worker**：主线程之外用 `OffscreenCanvas`，可在 Worker / Worklet 中绘制（见 OffscreenCanvas）。
- **服务端运行时**：原生无 Canvas；Node 等靠 `node-canvas` 这类第三方实现，非平台原生。

## 异步与取消

绘制命令是同步的；仅导出类（`toBlob()`）以回调 / Promise 异步返回。无内建取消语义，动画循环由应用自行 `cancelAnimationFrame()`。

## 安全与权限边界

- **跨源与 tainted canvas**：把跨源图像画入画布后，若该图未带 CORS 许可（`crossOrigin="anonymous"` 且服务端允许），画布被标记为 tainted，`toDataURL()` / `getImageData()` 抛 SecurityError。
- 无权限门、可在非安全上下文使用。

## 生命周期与资源释放

canvas 位图随元素移除回收，但**大面积 canvas 内存占用高**：不再使用时把 `width` / `height` 置 0（或调 `transferControlToOffscreen()` 转移）以释放后备缓冲；`createObjectURL` 产生的引用需 `revokeObjectURL()`。

## 选型边界与兼容性

- **适用**：中等数量图元、高频局部重绘、像素级处理、导出图片。
- **换用**：需要结构语义 / 独立事件 / CSS 样式的少量图形用 SVG；对象量极大或要 GPU 加速用 WebGL / WebGPU；纯布局装饰用 CSS。
- **兼容性**：桌面与移动端普遍支持；细节以 BCD 为准。

## 生态与常见上层库

裸用 Canvas 要自管场景树、命中测试与脏矩形重绘；下面这些库把这些沉淀掉，按需选其一而非全部。

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| Konva | 保留模式场景图 + 事件 / 命中测试 / 拖拽 | 做交互式 2D（标注、画板、简单游戏） |
| Fabric.js | 对象模型 + 序列化 + 内建编辑控件 | 图片编辑器、可保存 / 回放的画布 |
| PixiJS | 实为 WebGL 优先的 2D 渲染器 | 精灵数量大、需要 GPU 吞吐的 2D 场景 |

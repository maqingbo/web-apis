---
tier: T1
---

# OffscreenCanvas

Canvas 的绘制与解码默认都挤在页面主线程上：一旦你在同一帧里做大量坐标换算、像素处理或 WebGL 渲染，输入响应、界面更新就会被拖慢甚至掉帧。**OffscreenCanvas** 把"画布"与 DOM `<canvas>` 解耦，让你能在**后台线程（Worker）**里用 2D、WebGL/WebGL2 上下文绘制，再把结果作为位图或帧传回主线程上屏。它解决的是"把重活挪出主线程"这一件事——但不会替你解决数据组织、跨线程同步和真正的性能问题。

**今天你通常会在这些地方用到它：**

- **Worker 里渲染游戏 / WebGL 场景**：主线程专注处理输入与 UI。
- **地图图层预渲染**：在后台算好坐标、筛要素、画瓦片再贴上来。
- **批量图片处理**：解码 + 滤镜 + 导出全在 Worker 完成。
- **主线程被计算饿死时的兜底**：把纯绘制/计算移出关键路径。

## 主要接口

| 场景 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 创建离屏画布 | `new OffscreenCanvas(width, height)` | 在主线程或 Worker 直接建一块无 DOM 画布 |
| 转移现有画布 | `HTMLCanvasElement.transferControlToOffscreen()` | 把页面上的 `<canvas>` 控制权交给 Worker |
| 获取上下文 | `getContext('2d'|'webgl'|'webgl2')` | 在离屏画布上取得绘制上下文 |
| 送屏 | `transferToImageBitmap()` | 把当前帧转成位图交给主线程绘制 |
| 导出图片 | `convertToBlob()` | 在 Worker 里直接把画布编码成图片 |
| 跨线程 | Worker、`postMessage()`、transferable、`ImageBitmap` | 在主线程与 Worker 间传递画布与帧 |

> 完整用法见 [MDN OffscreenCanvas](https://developer.mozilla.org/zh-CN/docs/Web/API/OffscreenCanvas)。

## 宿主作用域

- **Window**：可用，并作为与 Worker 协同的一端。
- **Worker**：这是主战场；`transferControlToOffscreen()` 后由 Dedicated Worker 持绘制。各浏览器对 Service/Shared Worker、以及 `webgl`/`webgl2` 上下文支持程度不同，**需能力检测**。
- **服务端运行时**：不提供。

## 异步与取消

本身绘制同步，跨线程通信走 `postMessage` 事件模型。`transferControlToOffscreen()` 之后**主线程再也拿不到那个 `<canvas>` 的上下文**（控制权已让渡）。没有 `AbortSignal`；终止靠关闭 Worker。

## 安全与权限边界

- Worker 里**没有 DOM/CSS** 和多数页面 API，跨源污染等 Canvas 规则同样适用。
- 转移画布与位图用 transferable 对象，转移后原引用在该线程失效。

## 生命周期与资源释放

- **画布尺寸变化**要重新同步给 Worker；**Worker 终止**、**WebGL context lost** 都需要恢复策略。
- 高频传递大对象（每帧 `postMessage` 大数组）会抵消离屏收益——优先转移 `ArrayBuffer`、`ImageBitmap` 等资源而非复制。

## 选型边界与兼容性

- **确认瓶颈确实在主线程绘制/计算**才上；否则徒增同步复杂度。先测再拆。
- 少量绘制、需直接读写 DOM：留在主线程普通 Canvas。
- 3D/大规模 GPU：OffscreenCanvas 常与 WebGL/WebGPU 搭配（见 [WebGL](/parts/draw/webgl)）。
- **兼容性**：Chrome/Firefox 支持较完整，Safari 起步较晚，上线前按目标环境做 `OffscreenCanvas` 与上下文类型的能力检测。

---
tier: T1
---

# 图像数据与资源

图形 API 不只负责"画"，还要负责把图片**加载、解码、转换、导出**。早期只有一张 `<img>`：解码不可控、读像素只能同步 `getImageData`、想跨线程传图几乎没有手段，大图一多就卡主线程。围绕 Canvas 逐步补齐了三层数据形态——原始像素 `ImageData`、可高效绘制与跨线程传递的位图 `ImageBitmap`、以及异步解码的 `createImageBitmap()`/`img.decode()`——让你能控制"什么时候解码、以什么形态持有、怎么传走"。

**今天你通常会在这些地方用到它：**

- **图像滤镜 / 像素处理**：读写 `ImageData` 做马赛克、二值化、卷积。
- **缩略图 / 批量预处理**：在 Worker 里解码并缩放瓦片、图片。
- **Canvas 贴图与导出**：`drawImage()` 画进去，`toBlob()` 编码出来。
- **地图瓦片 / 图标精灵**：并发加载、按层级切换、取消过期请求。
- **视频帧处理**：把 `VideoFrame` 转成 `ImageBitmap` 再绘制或分析。

## 主要接口

| 数据或阶段 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| DOM 图片 | `HTMLImageElement`、`decode()`、`loading`、`crossOrigin` | 加载并（异步）解码普通图片 |
| 原始像素 | `ImageData`、`createImageData()`、`getImageData()`、`putImageData()` | 直接读写 RGBA 像素 |
| 可传递位图 | `ImageBitmap`、`createImageBitmap()` | 异步解码、高效绘制与跨线程传递 |
| 二进制来源 | Blob、ArrayBuffer、对象 URL | 表达网络/文件/内存中的图片数据 |
| Canvas 绘制 | `drawImage()`、`CanvasPattern` | 绘制图片/视频/Canvas/ImageBitmap |
| 导出 | `toBlob()`、`toDataURL()`、`OffscreenCanvas.convertToBlob()` | 把绘制结果编码为图片 |
| 底层解码 | WebCodecs `ImageDecoder`、`VideoFrame` | 精确控制解码流程，兼容性需确认 |

> 完整用法见 [MDN `ImageBitmap`](https://developer.mozilla.org/zh-CN/docs/Web/API/ImageBitmap) 与 [Canvas 图像像素操作](https://developer.mozilla.org/zh-CN/docs/Web/API/Canvas_API/Tutorial/Pixel_manipulation_with_canvas)。

## 宿主作用域

- **Window**：全部可用。
- **Worker**：可用 `ImageData`、`ImageBitmap`、`createImageBitmap()`、`OffscreenCanvas`；**不能用** `HTMLImageElement`（无 DOM）——在 Worker 里改用 `fetch` + `createImageBitmap`。
- **服务端运行时**：`ImageBitmap`/`ImageData` 非标准运行时内置，通常靠三方实现。

## 异步与取消

- 解码有两条异步路径：`img.decode()` 和 `createImageBitmap()`（返回 Promise）；`getImageData()`/`putImageData()` 是同步的。
- 没有 `AbortSignal`：网络图片取消靠 `fetch` + AbortController；`ImageBitmap` 用完靠 `close()` 释放，不是"取消"。

## 安全与权限边界

- **跨源污染（taint）**：没有 CORS 许可的远程图片画进 Canvas 后，画布被污染，`getImageData()`/`toBlob()`/`toDataURL()` 抛 `SecurityError`。跨源解码务必带 `crossOrigin` 并保证服务端 CORS。
- 对象 URL 与同源 Blob 不受此限。

## 生命周期与资源释放

这是最易漏的一类资源：

- **`ImageBitmap` 持有 GPU/图像内存，用完必须 `bitmap.close()`**，否则即使 JS 引用没了也可能滞留。
- 用 `URL.createObjectURL()` 造的地址，用完 `URL.revokeObjectURL()`。
- WebCodecs 的 `VideoFrame` 用 `close()`/`autoclose`。
- 高分屏下同时权衡逻辑尺寸、像素尺寸与 `宽×高×4` 的真实内存。

## 选型边界与兼容性

- **只是画一张图**：直接 `drawImage(img|ImageBitmap|canvas|video)`。
- **要逐像素算法**：`ImageData`。
- **要异步解码 / 跨线程 / 反复绘制**：`ImageBitmap` + `createImageBitmap()`。
- **要精确到帧的编解码控制**：WebCodecs（兼容性先确认）。
- **兼容性**：`ImageData`/`drawImage` 全平台；`ImageBitmap`/`createImageBitmap` 现代浏览器普遍支持，Safari 曾有滞后。

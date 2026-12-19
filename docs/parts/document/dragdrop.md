---
tier: T1
---

# 拖放

在原生拖放出现前，网页"拖动排序、拖文件进来"要么只能靠鼠标按下/移动/松开手搓（`mousedown`+`mousemove`，丢帧又不跟手），要么借助 Flash 这类插件。**HTML Drag and Drop**（WHATWG，HTML5 标准化）让"拿起一个东西、拖到可放置目标上松手"成为带语义的事件流：`dragstart`→`dragover`（默认阻止，要放行）→`drop`，拖动携带的数据通过 `DataTransfer` 在文本、URL、文件之间传递，还能跨标签、跨窗口乃至与操作系统互拖。

**今天你通常会在这些地方用到它：**

- **列表/看板排序**、拖拽组件布局。
- **拖文件上传**、拖文件夹。
- **拖富文本/选区**到别处、拖链接到书签栏。
- 页面之间、页面与系统之间搬数据。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 源属性 | `draggable` 属性、`ondragstart` | 让元素可被拖动、开始拖拽 |
| 事件流 | `dragstart`/`drag`/`dragenter`/`dragover`/`dragleave`/`drop`/`dragend` | 覆盖"拿起—经过—放下"全周期 |
| 载荷 | `DataTransfer`、`setData()`/`getData()`、`items`、`files`、`types` | 携带并读写拖拽数据（文本/URL/文件） |
| 反馈 | `effectAllowed`/`dropEffect`、`setDragImage()` | 光标样式与拖动预览图 |
| 目标放行 | 在 `dragover` 调 `preventDefault()` | 否则不会触发 `drop` |

> 用法见 [MDN Drag and Drop API](https://developer.mozilla.org/zh-CN/docs/Web/API/HTML_Drag_and_Drop_API)。

## 宿主作用域

- **Window**：可用（依赖 DOM 元素与事件）。
- **Worker**：不适用，拖放是页面交互。
- **服务端运行时**：不提供。

## 异步与取消

事件**同步逐个派发**；关键是**`dragover` 默认不触发放置，必须 `preventDefault()` 才允许 `drop`**。无 `AbortSignal`；拖拽可被系统 Esc 取消（触发 `dragend`）。跨窗口拖拽靠 `DataTransfer`，与 `postMessage`（[并发、后台与推送](/parts/workers/)）不同源机制。

## 安全与权限边界

- **不需要安全上下文**。
- 拖入的**文件/URL 来自外部，必须校验**再处理：`files` 可遍历上传、`getData('text/plain')` 可能被塞入脚本或 `javascript:` URL，直接当内容渲染/跳转有风险。
- 拖拽数据可跨源传递，别把敏感值放进 `DataTransfer`。

## 生命周期与资源释放

无长生命周期资源；`DataTransfer` 仅在拖拽事件期间有效，**事件外读它是空的**（不能保存对象异步再取）。要"拖出去时也带上自定义内容"需在 `dragstart` 里 `setData`。

## 选型边界与兼容性

- **页面内/与系统间拖放**：原生 DnD 够用。
- **需要触屏也能拖、或要做花哨的跟随预览**：原生 DnD 在移动端与自定义外观支持弱，常见做法是用 Pointer Events（见[事件模型](/parts/fundamentals/event)）自造拖拽。
- **拖到页面外复制、或纯粘贴**：走剪贴板——Clipboard API 正文在[设备与传感器](/parts/device/)。
- **兼容性**：桌面浏览器一致支持；`setDragImage` 细节与移动端支持参差，触屏场景优先自造。

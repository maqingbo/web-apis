---
tier: T1
---

# 元素观察（Resize 与 Intersection）

要在"元素尺寸变了"或"元素滚进/滚出视口"时做点什么，过去只能监听 `window.resize` 再自己量 `offsetWidth`、或拿 `getBoundingClientRect()` + 节流轮询——既不准（resize 只反映窗口、不反映单元素；盒尺寸受内容/容器影响时窗口根本没变），又费主线程。**IntersectionObserver**（2016）和 **ResizeObserver**（2018）把这两类高频、易错的观察交给浏览器在渲染帧里统一算，回调异步、自带节流。三者里 **MutationObserver 属于 DOM 规范**，正文见 [DOM](/parts/document/DOM)；本页只讲这两个独立规范。

**今天你通常会在这些地方用到它：**

- **懒加载 / 懒渲染**：图片、列表项进入视口附近再加载。
- **曝光与埋点**：广告、卡片是否真正被看到。
- **滚动吸附 / 导航高亮**：当前哪个 section 在视口。
- **响应容器**：组件随父容器尺寸（而非窗口）自适应重绘图表、Canvas、虚拟列表。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 交叉观察 | `IntersectionObserver`、`observe()`/`unobserve()`、`IntersectionObserverEntry` | 观察元素与视口/祖先的相交状态 |
| 交叉配置 | `threshold`、`root`、`rootMargin` | 定义"越过多少比例/边界"才回调 |
| 尺寸观察 | `ResizeObserver`、`ResizeObserverEntry`、`contentRect`/`contentBoxSize` | 观察元素盒子尺寸变化 |
| 生命周期 | `disconnect()` | 停止观察、释放目标引用 |

> 用法见 [MDN IntersectionObserver](https://developer.mozilla.org/zh-CN/docs/Web/API/Intersection_Observer_API) / [ResizeObserver](https://developer.mozilla.org/zh-CN/docs/Web/API/ResizeObserver)。

## 宿主作用域

- **Window**：可用（都依赖被渲染的元素）。
- **Worker**：**不可用**——观察的是布局/可见性，Worker 无渲染树。
- **服务端运行时**：不提供。

## 异步与取消

回调**异步、批量**投递，通常在样式与布局计算之后、绘制之前的帧里触发——**不要假设在 `requestAnimationFrame` 同帧执行**。`IntersectionObserver` 首次 `observe()` 会立即回调一次当前状态；`threshold` 数组可设多档。取消靠 `unobserve()`/`disconnect()`。`ResizeObserver` 若在回调里又改被观察元素尺寸，会触发 `ResizeObserver loop completed with undelivered notifications` 类告警，需断开或用一层 wrapper。

## 安全与权限边界

- **不需要安全上下文、无权限**；只观察本页面内的元素，不跨源、不读隐私数据。
- `IntersectionObserver` 对 `display:none`、零尺寸、被祖先 `overflow` 裁剪的元素按规则判定，别把"未触发"当成 bug。

## 生命周期与资源释放

观察器会**持有被观察元素的引用**：不再需要时必须 `disconnect()`，否则目标与回调闭包难以回收（典型泄漏）。一个观察器可观察多个元素，复用实例比每个元素建一个更省。

## 选型边界与兼容性

- **尺寸变化（含容器查询场景）**：ResizeObserver；**可见性 / 滚动进出**：IntersectionObserver；**节点结构变化**：MutationObserver（→ [DOM](/parts/document/DOM)）。
- 一次性判断单个元素是否可见，`getBoundingClientRect()` 更直接；持续观察才用 IntersectionObserver。
- 页面整体前后台可见性 → [页面与窗口](/parts/document/navigation) 的 Page Visibility。
- **兼容性**：两者现代浏览器普遍支持；`devicePixelContentBoxSize`、较新的 box size 选项支持度不一，使用前检测。

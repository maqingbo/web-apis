---
tier: T1
---

# Web Animations 与 View Transitions

元素级动效由两套原生能力承载：**Web Animations API** 用 JavaScript 直接创建和编排关键帧动画（`element.animate()`、`Animation`、`KeyframeEffect`），**View Transitions API** 在两组 DOM 状态之间生成平滑的页面过渡（`document.startViewTransition()`）。它们作用在文档与元素上，因此归入[文档与界面](/parts/document/)，而非图形渲染管线。

## 主要接口

下面的地图表示本主题计划覆盖的知识范围，不代表每一项都已经有独立文章。

| 主题 | 接口 | 作用 |
| --- | --- | --- |
| 动画对象 | `Element.animate()`、`Animation`、`AnimationEffect`、`KeyframeEffect` | 以 JS 时间轴创建、播放、暂停和编排关键帧动画 |
| 滚动驱动动画 | `animation-timeline`、`ScrollTimeline`、`ViewTimeline` | 让动画进度跟随滚动而非时钟 |
| 页面过渡 | `document.startViewTransition()`、`ViewTransition`、`::view-transition-*` 伪元素 | 在两组 DOM 快照之间自动过渡 |

> Canvas / WebGL 等绘制面内部的补间属于[图形与渲染](/parts/draw/)，不在本页展开。

## 相关专题

- [文档与界面](/parts/document/)
- [图形与渲染](/parts/draw/)
- [性能与观察](/parts/performance/)

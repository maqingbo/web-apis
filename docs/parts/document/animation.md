---
tier: T1
---

# 动画

元素级动效过去要么写 CSS `@keyframes` 再靠 JS 切类名间接驱动，要么用 `setInterval` 手搓补间——都难以精确控制进度、暂停、反向和组合，页面状态大改时还要自己实现"从旧画面平滑过渡到新画面"。原生答案分两套：**Web Animations API** 用 JavaScript 直接创建和编排关键帧动画（时间线、进度、缓动都是可编程对象）；**View Transitions API** 在两组 DOM 状态之间自动生成快照并平滑过渡。它们作用在文档与元素上，所以归入[文档与界面](/parts/document/)，而非图形渲染管线。

**今天你通常会在这些地方用到它：**

- **可编程补间动画**：进出场、数值过渡、动画编排（`element.animate()`）。
- **精确控制**：暂停、反向、变速、seek 到某进度、同步多个动画。
- **滚动驱动动画**：让进度跟随滚动而非时钟。
- **页面/状态切换过渡**：SPA 换视图时的共享元素动画。

## 主要接口

| 主题 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 动画对象 | `Element.animate()`、`Animation`、`KeyframeEffect`、`AnimationTimeline` | 以 JS 时间轴创建、播放、暂停、编排关键帧动画 |
| 读取与控制 | `document.getAnimations()`、`animation.playbackRate/pause/play/finish/cancel` | 检视并操控正在运行的动画 |
| 滚动驱动 | `animation-timeline`、`ScrollTimeline`、`ViewTimeline` | 让动画进度绑定滚动位置/元素进出视口 |
| 页面过渡 | `document.startViewTransition()`、`ViewTransition`、`::view-transition-*` 伪元素与 `view-transition-name` | 在两组 DOM 快照之间自动过渡 |

> 用法见 [MDN Web Animations API](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_Animations_API)。Canvas/WebGL 绘制面内部的补间属[图形与渲染](/parts/draw/)，不在本页。

## 宿主作用域

- **Window**：可用（动画直接驱动元素/文档）。
- **Worker**：**不可用**——动画依赖被渲染的 DOM 元素与合成线程，Worker 无 DOM。
- **服务端运行时**：不提供。

## 异步与取消

动画是**时间驱动的异步过程**：`Element.animate()` 同步返回 `Animation` 对象，运行状态靠 `finished`/`updateFinished` Promise 与 `currentTime` 等属性观察。`ViewTransition` 同样返回 Promise（含 `finished`）。取消靠 `animation.cancel()`；View Transition 可用 `skipTransition()` 或在回调里 `abort()`。

## 安全与权限边界

- 普通动画**不需要安全上下文、无权限**；`View Transition` 只是把页面渲染成快照，跨源内容受同源限制、不额外暴露数据。
- 真正要注意的是**无障碍与可用性**：大幅动画对前庭敏感用户不适，应尊重 `prefers-reduced-motion` 媒体查询降级。

## 生命周期与资源释放

`Animation` 有明确生命周期（idle / running / paused / finished）。**用 `element.animate()` 创建的动画不会因元素被移除自动清理**——大量一次性动画要 `cancel()`/`finish()` 释放，或用 `animation.commitStyles()` + `cancel()` 落定终态。反复 `getAnimations()` 长列表往往意味着有动画没被回收。

## 选型边界与兼容性

- **少量、纯装饰、无需 JS 精确控制的过渡**：CSS transition/animation 更轻；本页适合**需要 JS 编排**的场景。
- **页面级状态切换的平滑过渡**：View Transitions API。
- **绘制面/大量元素的逐帧动画**：走 Canvas/WebGL 而非逐元素 DOM 动画（见[图形与渲染](/parts/draw/)）。
- **兼容性**：Web Animations API 现代浏览器普遍支持；View Transitions 支持度较新、滚动驱动动画仍在铺开，使用前按目标环境检测并准备无动画降级。

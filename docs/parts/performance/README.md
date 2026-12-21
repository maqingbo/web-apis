---
tier: T0
---

# 性能与观察

性能 API 的目标不是给出一个笼统分数，而是提供统一时间轴、渲染时机和可观察事件，帮助定位加载、资源请求、主线程任务、交互和视觉稳定性中的具体问题。

下面的 API 地图是本组相关的知识全景（含跨引）。末列「正文」标出该族正文之家：直接给本组页面即本组覆盖；`↗ [页面]` = 正文之家在别组，此处仅备查；`○ 机制` = 不立专题、只在概览讲。

## API 地图

| 领域 | 主要接口与 API | 观察内容与优化手段 | 正文 |
| --- | --- | --- | --- |
| 高精度时间 | High Resolution Time、`performance.now()`、`performance.timeOrigin` | 单调递增的高精度时间基准 | [性能时间轴与计时](/parts/performance/timeline) |
| 自定义测量 | User Timing：`performance.mark()`、`measure()`、`clearMarks()` | 记录业务阶段和自定义耗时 | [性能时间轴与计时](/parts/performance/timeline) |
| 统一时间轴 | Performance Timeline、`PerformanceEntry`、`PerformanceObserver` | 查询或订阅不同类型的性能条目 | [性能时间轴与计时](/parts/performance/timeline) |
| 页面导航 | Navigation Timing、`PerformanceNavigationTiming` | DNS、连接、请求、响应、DOM 和加载阶段 | [导航与资源计时](/parts/performance/navigation-resource) |
| 资源请求 | Resource Timing、`PerformanceResourceTiming`、Server Timing | 脚本、样式、图片等资源的网络阶段和服务端指标 | [导航与资源计时](/parts/performance/navigation-resource) |
| 绘制体验 | Paint Timing、Largest Contentful Paint、Layout Instability | 首次绘制、最大内容绘制和布局偏移 | [核心体验指标](/parts/performance/web-vitals) |
| 交互响应 | Event Timing、Long Tasks API、Long Animation Frames API | 输入延迟、长任务和阻塞渲染的脚本工作 | [核心体验指标](/parts/performance/web-vitals) |
| 元素观察 | `MutationObserver`、`ResizeObserver`、`IntersectionObserver` | DOM 变化、尺寸变化和可见区域交叉状态 | ↗ [元素观察](/parts/document/observers)、[DOM](/parts/document/DOM) |
| 渲染调度 | `requestAnimationFrame()`、`requestIdleCallback()`、Prioritized Task Scheduling API | 在渲染前、空闲期或指定优先级执行任务 | [渲染时机与调度](/parts/performance/render-scheduling) |
| 页面生命周期 | Page Visibility API、`visibilitychange`、`pageshow`、`pagehide`、`PageTransitionEvent.persisted`、freeze / resume | 处理可见性变化、冻结恢复、页面卸载和往返缓存（BFCache） | [页面生命周期与 BFCache](/parts/performance/lifecycle-bfcache) |
| 内存与压力 | `performance.measureUserAgentSpecificMemory()`、Pressure API | 内存占用或系统资源压力，支持度有限 | ○ 机制 |
| 资源加载调度 | Resource Hints（`preload`、`preconnect`、`modulepreload`、`prefetch`）、Priority Hints（`fetchpriority`、`importance`）、Speculation Rules | 提前建立连接、提升关键资源优先级、预测性预渲染下一页 | [加载提速：Hints 与预渲染](/parts/performance/loading-hints) |

## 组内主线

本分类包含两条主线：**观测**（性能时间轴与各类计时条目）用于定位问题；**提速手段**（Resource Hints、Priority Hints、Speculation Rules、渲染时机控制）用于改变加载与调度顺序。两者要成对使用——先测量确认瓶颈，再选择手段，否则优化无法验证。

指标类要点归属：Core Web Vitals（LCP / CLS / INP 等）建立在性能条目之上、不是独立 API，采集与判读见[核心体验指标](/parts/performance/web-vitals)；元素观察正文之家在[文档与界面 · 元素观察](/parts/document/observers)与 [DOM](/parts/document/DOM)；Page Visibility 基础见[页面与窗口](/parts/document/navigation)；生命周期与 BFCache 见[页面生命周期与 BFCache](/parts/performance/lifecycle-bfcache)。

## 相关专题

- [基础与数据模型](/parts/fundamentals/)
- [文档与界面](/parts/document/)
- [网络与数据传输](/parts/getData/)
- [并发、后台与推送](/parts/workers/)

---
tier: T1
---

# 核心体验指标

网页性能过去只看 `load` 事件——可"加载完成"和"用户觉得快"是两回事：图片陆续撑开布局、点了半天没反应、主线程被长任务卡住，`onload` 一个都反映不了。Google 在 2020 年推出 **Core Web Vitals**，把体验拆成能在真实用户里采集的量化指标——**加载（LCP）、视觉稳定（CLS）、交互响应（INP）**——并纳入搜索的页面体验信号。它们**不是一组新 API**，而是建立在 Performance Timeline 条目之上的指标：靠 `PerformanceObserver` 订阅特定 `PerformanceEntry` 算出来。

**今天你通常会在这些地方用到它：**

- **RUM / 站点性能看板**：持续采集真实用户的 LCP、CLS、INP 分布。
- **SEO / 页面体验**：Core Web Vitals 是 Google 的排名信号之一。
- **CI 性能预算**：给关键指标设阈值，性能回归即拦截。
- **定位卡顿**：用 Long Tasks / LoAF 找出阻塞主线程的脚本。

## 主要接口

| 指标 | 对应条目 / 入口 | 衡量什么 |
| --- | --- | --- |
| LCP | `largest-contentful-paint` entry | 视口内最大内容元素完成渲染的时刻（加载） |
| CLS | `layout-shift` entry | 未预期布局偏移的累计值（视觉稳定） |
| INP | `event` entry（Event Timing） | 交互到下一次渲染的延迟，取最坏的一次（响应） |
| FCP / TTFB | `paint`、`navigation` entry | 首次内容绘制、首字节——辅助加载诊断 |
| Long Tasks / LoAF | `longtask`、`long-animation-frame` entry | >50ms 的阻塞任务、长动画帧——卡顿定位 |
| 采集底座 | `PerformanceObserver`、`performance.getEntriesByType()` | 订阅上述条目，`buffered: true` 取历史 |

> 采集 API 见 [PerformanceObserver（MDN）](https://developer.mozilla.org/zh-CN/docs/Web/API/PerformanceObserver)；官方 JS 封装见 [web-vitals（GitHub）](https://github.com/GoogleChrome/web-vitals)。

## 宿主作用域

- **Window**：全部指标可采（都是主文档级体验）。
- **Worker**：`PerformanceObserver` 存在，但 Web Vitals 描述的是页面渲染与交互，一般不在 Worker 里采集。
- **服务端 / 边缘运行时**：不适用——只有浏览器才有绘制与交互。

## 执行模型

事件驱动：`new PerformanceObserver(cb).observe({ type, buffered: true })` 订阅，条目异步产出。关键点是 **LCP / CLS / INP 的"最终值"要等到页面收尾才确定**——LCP 后续不再变化、INP 需覆盖整个生命周期取最差交互——所以正式上报通常在 `pagehide` / `visibilitychange` 时发出，而不是首屏就报。

## 资源与释放

`PerformanceObserver` 用完要 `disconnect()`，否则回调被持续持有、条目缓冲区可能一直增长。用 `buffered: true` 可一次性取回已发生的条目，不必为了补历史而常驻监听。

## 使用前提与边界

- **跨源资源**：LCP 及计时要精确，跨域图片 / 脚本的响应需带 `Timing-Allow-Origin`，否则细节被抹平、时间不可信。
- **SPA 软导航**：路由切换要重新界定一次指标会话，否则跨页累加导致 CLS / INP 失真。
- **实验室 ≠ 现场**：Lighthouse 是受控的单次采样，排名看的是 RUM（如 Chrome UX Report）里的真实用户分布，两者分开读。

## 选型边界与兼容性

- **别拿 `onload` / FID 代表体验**：FID 已于 **2024-03 被 INP 取代**——FID 只测首次输入、且依赖页面恰好加载后可交互，覆盖不了持续使用中的卡顿。
- 参考阈值（good 上限）：LCP ≤ 2.5s、INP ≤ 200ms、CLS ≤ 0.1；FCP / TTFB / TBT 作辅助诊断。
- 兼容：LCP / CLS / Long Tasks 在 Chromium 与 Firefox 较全；INP / LoAF 较新，各家跟进中——**以 BCD 为准**。

## 生态与常见上层库

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| `web-vitals`（JS 库，非标准） | Google 官方，封装 observer + 最终值判定与归属逻辑，`onLCP / onCLS / onINP` 回调 | 想少踩坑、跨浏览器一致地上报现场数据 |
| Lighthouse / PageSpeed Insights | 实验室跑分与诊断工具，非运行时 API | 定位问题、在 CI 里卡性能预算 |

## 最小示例

```js
import { onLCP, onCLS, onINP } from 'web-vitals';
const send = (m) => navigator.sendBeacon('/vitals', JSON.stringify(m));
onLCP(send); onCLS(send); onINP(send);   // 库在页面收尾时给最终值，回调会多次触发
// 聚合时看 p75（第 75 百分位）而非平均值：LCP≤2.5s、INP≤200ms、CLS≤0.1 为 good
```

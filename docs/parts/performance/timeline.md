---
tier: T1
---

# 性能时间轴与计时

用 `Date.now()` 测耗时，既怕系统时间被改，精度又粗。**High Resolution Time** 提供单调、亚毫秒的 `performance.now()`；**User Timing** 让你用 `mark()` / `measure()` 把业务阶段变成可查询的"计时条目"；**Performance Timeline** 则用 `PerformanceObserver` 把内置与自定义条目统一成一条可订阅的流。它是整个[性能与观察](/parts/performance/)的**底座**——导航 / 资源计时、[核心体验指标](/parts/performance/web-vitals) 都读的是同一套条目。

**今天你通常会在这些地方用到它：**

- 测首屏 / hydration / 关键请求耗时并上报。
- 在组件或框架里打 `mark` / `measure`。
- 用 `PerformanceObserver` 流式收集各类计时条目。
- 定位长任务、卡顿（配合 [核心体验指标](/parts/performance/web-vitals)）。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 高精度时间 | `performance.now()`、`performance.timeOrigin` | 单调、亚毫秒时间基准 |
| 自定义打点 | `performance.mark()`、`measure()`、`clearMarks()` / `clearMeasures()` | 把业务阶段变成计时条目 |
| 统一时间轴 | `PerformanceEntry`、`performance.getEntries()` / `getEntriesByType()` | 查询条目 |
| 订阅 | `PerformanceObserver`、`observe({ type, buffered })`、`takeRecords()` | 监听新条目到达 |

> 完整用法见 [MDN Performance API](https://developer.mozilla.org/zh-CN/docs/Web/API/Performance)。

## 宿主作用域

- **Window**：全可用。
- **Worker**：`performance` / `PerformanceObserver` 在各 Worker 内可用，可测 Worker 自身耗时。
- **服务端运行时**：Node / Deno / Bun 提供 `performance.now()` 等子集，跨端代码留意差异。

## 执行模型

`mark` / `measure` 同步产出条目；订阅端 `PerformanceObserver` 把条目**异步、批量**回调出来（不是每条即时同步）。默认回调在微任务 / 空闲时进行——**测量本身要轻**，别在高频循环里同步读大数组阻塞主线程。

## 资源与释放

`PerformanceObserver` 用完 `disconnect()`。浏览器对条目缓冲区有上限，超了会丢最旧的；持续高频打点要及时消费或用 `takeRecords()` 清空。

## 选型边界与兼容性

- 想看"用户实际体验好坏"：用 [核心体验指标](/parts/performance/web-vitals)（LCP / CLS / INP），它们建立在这些条目之上。
- 想看"加载各阶段耗时"：用 [导航与资源计时](/parts/performance/navigation-resource)。
- `measure()` 的 `detail` 可带自定义数据；跨源 / 跨 iframe 的条目细节受安全策略限制。

## 最小示例

```js
performance.mark('render-start');
renderList();
performance.mark('render-end');
performance.measure('列表渲染', 'render-start', 'render-end');

const obs = new PerformanceObserver((list) => {
  for (const e of list.getEntries()) console.log(e.name, e.duration.toFixed(1));
});
obs.observe({ type: 'measure', buffered: true });   // buffered 连历史条目一起收
```

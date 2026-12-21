---
tier: T1
---

# 渲染时机与调度

> 📌 在渲染管线里选对时机干活：`requestAnimationFrame()` 在每帧绘制前批量更新画面，`requestIdleCallback()` 在空闲期执行低优先级任务，Prioritized Task Scheduling API 提供显式优先级。与 Web Animations（见[文档与界面](/parts/document/animation)）分治——本页只管"何时执行"，不讲动画本身。

<!-- 骨架：本轮只立页面与定位导语，正文待填 -->

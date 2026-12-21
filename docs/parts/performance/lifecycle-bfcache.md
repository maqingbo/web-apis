---
tier: T1
---

# 页面生命周期与 BFCache

> 📌 页面存续状态与往返缓存：`freeze` / `resume`、`pageshow` / `pagehide` 与 `PageTransitionEvent.persisted` 处理卸载与恢复；BFCache（往返缓存）让后退 / 前进瞬间恢复，但一个 `unload` 监听或 `Cache-Control: no-store` 就可能让它失效。Page Visibility 基础见[页面与窗口](/parts/document/navigation)。

<!-- 骨架：本轮只立页面与定位导语，正文待填 -->

---
tier: T1
---

# 配额与持久化

浏览器里的各种存储——[Web Storage](/parts/storage/webStorage)、[IndexedDB](/parts/storage/indexDB)、[Cache API](/parts/storage/cache)、[OPFS](/parts/storage/opfs)——共享一套**配额体系**。但很长一段时间里，"我的数据占了多少、还剩多少、浏览器什么时候会清掉我"全是黑盒：离线应用（PWA）最怕的就是用户某天回来发现本地数据被自动清空了，却无从得知也无法阻止。

**Storage Standard**（WHATWG）的 **StorageManager**（2017 年前后落地）补上这一环：`estimate()` 让你查到用量与配额，`persist()` 让你**申请豁免自动清理**，`persisted()` 查询申请结果。从此"存储会不会被清"从运气变成了可管理的决策。

**今天你通常会在这些地方用到它：**

- **离线应用 / PWA**：安装后申请持久化，避免数据被 LRU 清掉。
- **写大数据前检查空间**：`estimate()` 预判还够不够。
- **存储监控**：用量接近配额时提前给用户提示。
- **诊断**：排查"数据莫名消失"时先看 `persisted()` 是不是 false。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 查询用量 | `navigator.storage.estimate()`（`usage` / `quota`）、`usageDetails` | 当前源的已用字节与配额上限 |
| 申请持久化 | `navigator.storage.persist()`、`.persisted()` | 申请豁免自动清理；查询是否已生效 |

> 完整用法见 [MDN StorageManager](https://developer.mozilla.org/zh-CN/docs/Web/API/StorageManager)。

## 宿主作用域

- **Window**：可用。
- **Worker**：Dedicated / Shared / Service Worker 都可用。
- **服务端运行时**：不提供（浏览器存储概念）。

## 异步与取消

全 Promise：`estimate()` / `persist()` 都返回 Promise。`persist()` 的授权可能是自动的（已安装 PWA、已授予通知权限等"高参与度"信号）也可能需要用户交互；不能预期一定成功。

## 安全与权限边界

- **持久化不是永久的**：用户手动清除站点数据仍然会删；`persist()` 只豁免"浏览器按存储压力自动回收"。
- **存储分区**：配额按顶级站点分区计算，第三方 iframe 独立核算。
- 浏览器对未持久化数据按 **LRU 逐源整体回收**——回收是"整源"级的，不分你哪种存储。

## 生命周期与资源释放

配额通常在 GB 级（随磁盘剩余空间浮动），Web Storage 另有 5MB 小额限制。存储压力下的清理、`persist()` 的授权策略细节以各浏览器实现为准。

## 选型边界与兼容性

- **做离线 / 大存储应用**：初始化时 `persist()` + 监控 `estimate()`，是标准动作。
- **普通页面**：不必主动 `persist()`（有授权成本），正常使用即可。
- **兼容性**：现代浏览器普遍支持；`usageDetails` 等细节成员以 BCD 为准。

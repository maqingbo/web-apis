---
tier: T1
---

# 消息与推送

消息与推送让页面在后台或与用户分离时仍能接收事件并提醒用户：**Notifications** 负责向用户展示系统通知，**Push** 由推送服务在页面未打开时唤醒 Service Worker，**Background Sync** 与 **Periodic Background Sync** 负责在合适时机重试或周期性执行任务。这一族的能力主体是 Service Worker，正文之家设在本分类。

## 主要接口

下面的地图表示本主题计划覆盖的知识范围，不代表每一项都已经有独立文章。

| 主题 | 接口与机制 | 作用 |
| --- | --- | --- |
| 系统通知 | `Notification`、`ServiceWorkerRegistration.showNotification()` | 向用户展示桌面或移动端通知 |
| 服务器推送 | Push API：`PushManager`、`push` 事件、推送订阅 | 页面未打开时由推送服务唤醒 Service Worker |
| 后台同步 | Background Sync：`SyncManager`、`sync` 事件 | 网络恢复后重试失败的操作 |
| 周期性后台任务 | Periodic Background Sync | 按规律在后台刷新内容 |
| 徽标 | Badging API：`setAppBadge()` | 在应用图标上显示未读角标 |

## 使用原则

- 推送订阅、通知授权都要显式征询用户，`Notification` 的展示权限受用户手势与安全上下文约束。
- Push 走 HTTP 推送协议，服务端侧细节参见[网络与数据传输](/parts/getData/)。
- 事件处理要在 Service Worker 生命周期内完成，注意与页面上下文的区别。

## 相关专题

- [后台与并发](/parts/workers/)
- [网络与数据传输](/parts/getData/)
- [安全模型](/parts/security/)

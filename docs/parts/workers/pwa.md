---
tier: T1
---

# PWA 与应用化

渐进式 Web 应用（PWA）用一组原生能力把网页"安装"为独立应用：清单描述外观与启动行为，安装事件让用户加到桌面/主屏，配合 Service Worker 的离线缓存与推送构成完整体验。它以 Service Worker 为运行底座，正文之家设在**并发、后台与推送**。

## 主要接口

下面的地图表示本主题计划覆盖的知识范围，不代表每一项都已经有独立文章。

| 主题 | 接口与机制 | 作用 |
| --- | --- | --- |
| 应用清单 | Web App Manifest（`manifest`、`file_handlers`、`protocol_handlers`、` shortcuts`） | 声明名称、图标、显示模式、启动与关联 |
| 安装 | `beforeinstallprompt`、`prompt()`、`appinstalled`、`getInstalledRelatedApps()` | 触发安装并查询安装状态 |
| 窗口外观 | Window Controls Overlay | 自定义标题栏、把内容延伸到系统窗口控件区 |
| 启动与关联 | Launch Handler API、File Handling、Protocol Handler | 从 OS 以文件/协议/URL 启动应用 |
| 离线与更新 | Service Worker、Navigation Preload | 离线可用与版本更新（详见概览） |
| 内容与角标 | Content Index API、Badging API | 离线内容检索与应用角标 |

## 使用原则

- 安装、离线、推送互相依赖：先有可离线的 Service Worker，安装提示才会出现。
- 清单字段与窗口外观支持的项随浏览器变化，以目标平台发布说明为准。
- 把"能不能装"当作渐进增强，网页在不支持安装的浏览器上仍应正常可用。

## 相关专题

- [后台与并发](/parts/workers/)
- [消息与推送](/parts/workers/push)
- [数据存储与缓存](/parts/storage/)
- [安全模型](/parts/security/)

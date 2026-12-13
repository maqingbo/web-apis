---
tier: T1
---

# Web Storage

在它出现之前，网页想在浏览器里"记住点什么"，唯一的正规渠道是 **Cookie**：每次 HTTP 请求都把数据背在身上，4KB 上限，服务端还得处理这些无关流量。大量"只是想本地记个主题偏好、表单草稿"的场景，被迫走了这条又慢又脏的路。

**Web Storage**（WHATWG HTML，约 2009 年落地）补的就是这个空档：给每个源一个**不随请求上传**的同步键值仓——`localStorage` 持久保存，`sessionStorage` 只活在一个标签页里。它不参与 HTTP、API 简单到一行就能读写，成为前端"本地小配置"的默认去处。

**今天你通常会在这些地方用到它：**

- **界面偏好**：主题、语言、折叠状态等小配置。
- **表单草稿 / 未完成状态**：刷新不丢。
- **跨标签页同步**：`storage` 事件让其他标签页知道"数据变了"。
- **登录态缓存**（常见但有争议，见安全边界）。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 持久键值 | `localStorage` | 同源持久保存，清除前一直存在，约 5MB |
| 会话键值 | `sessionStorage` | 只活在一个标签页的生命周期里 |
| 读写 | `.getItem()` / `.setItem()` / `.removeItem()` / `.clear()` / `.key()` / `.length` | 同步字符串键值操作 |
| 跨标签通知 | `storage` 事件（`StorageEvent`） | 其他标签页改了同源数据时收到通知 |

> 完整用法见 [MDN Web Storage API](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_Storage_API)。只存字符串，存对象要先 JSON 序列化。

## 宿主作用域

- **Window**：可用。
- **Worker**：Dedicated / Shared Worker 可访问同源存储；**Service Worker 没有**（规范排除，需要持久数据用 IndexedDB）。
- **服务端运行时**：不提供（浏览器客户端概念）。

## 异步与取消

**全同步**：`getItem/setItem` 立即返回并阻塞主线程——大量数据或高频读写会造成卡顿，这是它和 IndexedDB 最本质的差别之一。无取消语义。

## 安全与权限边界

- **同源隔离**：不同源互相读不到。
- **XSS 可读**：同页任何脚本能拿走全部内容——**别把敏感凭据明文放这里**，token 类数据要配合 HttpOnly Cookie 或后端会话。
- **存储分区**：第三方 iframe 里的 Web Storage 被按顶级站点分区隔离，跨站跟踪基本失效。
- **永不主动过期**：浏览器不清理（除非存储压力或用户手动清除），数据会一直躺着。

## 生命周期与资源释放

`localStorage` 持久到用户清除；`sessionStorage` 随标签页关闭销毁。配额约 5MB/源（各浏览器略有差异）。没有"过期时间"概念，需要 TTL 只能自己存时间戳判断。

## 选型边界与兼容性

- **少量字符串键值**：Web Storage（最简单）。
- **结构化 / 大量 / 需要索引**：[IndexedDB](/parts/storage/indexDB)。
- **缓存网络响应**：[Cache API](/parts/storage/cache)。
- **必须随请求发给服务端**：Cookie（Web Storage 不参与 HTTP）。
- **兼容性**：全平台浏览器支持；Service Worker 与服务端运行时不可用。

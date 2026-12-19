---
tier: T1
---

# 页面与窗口

浏览器标签页本身也是一个可编程对象：`window` 是全局宿主、`location` 描述并驱动地址、`history` 管理会话记录。过去做 SPA 路由只能监听 `hashchange`/`popstate`、手写 URL 拼装与"前进后退恢复"，且拿不到"导航是否被拦截、是不是跨文档"这类统一语义。**History / Location API**（WHATWG HTML，早已内建）+ 较新的 **Navigation API**（2022，统一同/跨文档导航、可拦截可异步提交）和 **Page Visibility**（2011）合起来，覆盖"当前页在哪、要去哪、能不能去、可见不可见"。

**今天你通常会在这些地方用到它：**

- **SPA 路由**：改地址栏、push/replace 历史记录、拦截导航（Navigation API）。
- **URL 解析与构造**：`new URL()`、读写 `location` 各部分。
- **前/后/跳记录**：`history.back()`、`go()`、`state`。
- **省资源**：页面切后台时暂停动画、轮询、视频。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 窗口 | `Window`、`window.top`/`parent`、`open()`/`close()`、结构化克隆的 `postMessage` | 浏览上下文与跨窗口通信入口 |
| 地址 | `Location`、`URL`、`URL` 读写、`assign()`/`replace()`/`reload()` | 解析、读取、驱动当前 URL |
| 会话历史 | `History`、`pushState()`/`replaceState()`、`state`、`back()`/`go()`、`popstate` | 管理历史记录条目与状态 |
| 导航编排 | `Navigation`（`navigate()`）、`currentEntry`、`traverse()`/`reload()`、`navigate` 事件的拦截/`commit`/`finish` | 统一、可拦截的同/跨文档导航 |
| 可见性 | `document.visibilityState`、`document.hidden`、`visibilitychange` | 感知页面是否对用户可见 |

> 用法见 [MDN History](https://developer.mozilla.org/zh-CN/docs/Web/API/History) / [Navigation API](https://developer.mozilla.org/zh-CN/docs/Web/API/Navigation_API)；`URL`/`URLSearchParams` 基础见 [URL 与查询串](/parts/fundamentals/url)。

## 宿主作用域

- **Window**：完整可用。
- **Worker**：Service Worker 有 `WindowClient` 等 Clients API 可影响页面（见[并发、后台与推送](/parts/workers/)）；Dedicated/Shared Worker 没有 `location`/`history`。
- **服务端运行时**：无浏览器导航模型。

## 异步与取消

- `location.assign/href=` 触发**同步发起的导航**（文档随即被替换，JS 中断）；`pushState`/`replaceState` 不导航、仅改记录，同步。
- **Navigation API 的导航是异步的**：`navigate` 事件里可拦截、`destination` 可读、`info.signal`（`AbortSignal`）用于取消，`commit`/`finish` 反映提交进度。
- Page Visibility 靠 `visibilitychange` 事件，非轮询。

## 安全与权限边界

- **同源策略**：跨源只能访问 `location` 的受限字段（如 `href` 的 origin 部分），不能读对方 DOM/完整 location——见安全模型（同源策略/CORS）。
- `postMessage` 跨窗口通信必须校验 `origin` 与 `source`，别盲目信任消息。
- `history.state` 会序列化进会话、可能出现在后退恢复里，不放机密。
- `window.open` 弹窗受弹窗拦截器约束；跨源引用用 `rel="noopener"`。

## 生命周期与资源释放

`popstate`/`navigate`/`visibilitychange` 监听在组件卸载时要移除。`url`/`history` 相关引用无长生命周期资源，但 Service Worker/跨窗口 `MessagePort` 需主动关闭。切后台的 `visibilitychange` 是暂停计时器/动画的挂钩点，回来再恢复。

## 选型边界与兼容性

- 需要**统一、可拦截、可异步的导航生命周期** → Navigation API（正在取代对 `hashchange`/`popstate` 手写拼接）。
- 只要**改地址不刷新** → `history.pushState`。
- 跨文档消息与"开新窗口通信" → [URL](/parts/fundamentals/url)、`postMessage` 与 [并发、后台与推送](/parts/workers/)。
- **兼容性**：`location`/`history`/Page Visibility 全平台一致；**Navigation API 较新**（Chromium 系先行），需检测并退回 History API 路由。

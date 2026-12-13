---
tier: T1
---

# Cookie

Cookie 是 Web 平台**最老的客户端存储**：1994 年 Netscape 为"记住购物车"发明它，用一行"服务器下发、浏览器保存、之后每次请求自动带回"的机制，解决了 HTTP 天生无状态、服务端认不出人的问题。后来 Web Storage、IndexedDB 陆续出现，把"纯本地存储"的职责接管走——但 Cookie 有一样它们都给不了的能力：**数据随 HTTP 请求自动发送**。所以它今天的定位非常清楚：不再是存储，而是**会话载体**。

**今天你通常会在这些地方用到它：**

- **登录态 / 会话 ID**：服务端 `Set-Cookie` 下发，配合 `HttpOnly` 防 XSS 窃取。
- **CSRF 防护**：`SameSite` 属性是第一道闸。
- **服务端个性化**：需要服务端读到的少量状态。
- **异步管理**：Cookie Store API 在页面 / Service Worker 里 Promise 化地读写、监听变化。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 页面读写 | `document.cookie` | 同步字符串读写（一次只能设一条、没有 Promise，古董 API） |
| 服务端下发 | `Set-Cookie` 响应头（`HttpOnly` / `Secure` / `SameSite` / `Partitioned` / `Max-Age`） | 服务端设置 Cookie 及其安全属性 |
| 异步管理 | Cookie Store API：`cookieStore.get()/set()/delete()`、`change` 事件 | Promise 化读写，监听 Cookie 变化（SW 可用） |

> 完整用法见 [MDN Cookie](https://developer.mozilla.org/zh-CN/docs/Web/API/Document/cookie) 与 [MDN Cookie Store API](https://developer.mozilla.org/zh-CN/docs/Web/API/Cookie_Store_API)。

## 宿主作用域

- **Window**：`document.cookie` 可用。
- **Worker**：**没有 `document`**——Worker 里只能用 Cookie Store API（较新，Chromium 系支持为主），或干脆不碰 Cookie。
- **服务端运行时**：读取与下发由服务器完成（`Set-Cookie` 头），本页讲的是浏览器侧。

## 异步与取消

`document.cookie` 是同步的；Cookie Store API 是 Promise 化的，`change` 事件可在页面与 Service Worker 中监听 Cookie 变化（登录态变更即时感知）。

## 安全与权限边界

- **`HttpOnly`**：JS 读不到，是防 XSS 偷会话的关键——敏感 Cookie 必须加。
- **`SameSite`**：`Lax`（现代默认）/ `Strict` / `None`+`Secure`，限制跨站请求是否带上它，防 CSRF。
- **`Secure`**：仅 HTTPS 传输。
- **`Partitioned`（CHIPS）**：第三方 Cookie 按顶级站点分区；**第三方 Cookie 整体正在被淘汰**，追踪类 Cookie 逐步失效。
- Cookie 会随每个同源请求自动携带——这也是它"慢"的原因：别用它存大或无关数据。

## 生命周期与资源释放

`Max-Age` / `Expires` 控制过期，不设则为**会话 Cookie**（关浏览器即清）。删除 Cookie 由服务端下发过期指令或 JS 覆盖同名（`HttpOnly` 的 JS 删不掉）。

## 选型边界与兼容性

- **要随请求发送、服务端要读、要 HttpOnly 防偷**：Cookie，且优先服务端下发。
- **纯前端本地存储**：用 [Web Storage](/parts/storage/webStorage) / [IndexedDB](/parts/storage/indexDB)，别再拿 Cookie 当仓库。
- **与请求联动**：`fetch` 的 `credentials` 模式决定跨域时带不带它（见 [Fetch](/parts/getData/fetch) 的 CORS 拆解）。
- **兼容性**：`document.cookie` 全平台；Cookie Store API 较新，以 BCD 为准。

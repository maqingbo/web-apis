---
tier: T1
---

# URL 与查询串

处理网址这件事，早年全靠字符串手艺：用 `split('?')`、正则去抠协议 / 域名 / 查询串，配合 `encodeURI` / `decodeURI` 和 `location.search` 手动拼参数。一旦碰上相对路径、端口、重复参数、特殊字符，就容易出错，各家解析行为也不完全一致。

WHATWG 的 **URL 标准**把"怎么把一个网址解析成各部分、再安全地拼回去"标准化了：`URL` 负责解析和构造（能给一个 `base` 把相对地址解析成绝对地址），`URLSearchParams` 专门管查询串。`new URL()` 顺便充当合法性校验——解析不了就抛错。它们跨浏览器行为一致，Node 也直接提供。

**今天你通常会在这些地方用到它：**

- **解析当前地址**：把 `location.href` 变成 `URL`，读 `pathname`、`searchParams`，比手抠 `location.search` 稳。
- **带参请求 / 分享链接**：用 `URLSearchParams` `set` / `append` 拼查询串，自动处理编码。
- **相对转绝对**：`new URL('api/users', 'https://example.com/page')` 得到完整地址。
- **校验输入**：判断用户填的网址合不合法，用 `try { new URL(x) } catch {}`。
- **改写某一部分**：只换 `hash`、只换域名而不动其它，用属性赋值最不易错。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 解析 / 构造 | `URL(input, base?)`、`.protocol` `.host` `.hostname` `.port` `.pathname` `.search` `.hash` `.origin` | 拆解或拼装网址各部分；带 base 做相对解析；非法即抛错 |
| 查询串 | `URLSearchParams`（`get/set/append/delete/has/entries`）、`url.searchParams` | 读写 `?a=1&b=2` 这类参数，自动编解码 |
| 编解码 | `encodeURIComponent()` / `decodeURIComponent()` | 编单个参数值（整段 URL 才用 `encodeURI`） |

> `URL.createObjectURL()` / `revokeObjectURL()` 也挂在 `URL` 上，但属于二进制引用，正文见 [Blob 与文件](/parts/fundamentals/blob-file)。完整用法见 [MDN URL](https://developer.mozilla.org/zh-CN/docs/Web/API/URL)。

## 宿主作用域

- **Window**：可用。
- **Worker**：可用。
- **服务端运行时**：Node、Deno、Bun、workerd 都把 `URL` / `URLSearchParams` 作为全局提供（WinterTC 对齐），Node 的 `node:url` 模块另有历史工具。

## 异步与取消

全部同步：构造、解析、`toString()` 立即返回，无 Promise、无取消语义。

## 安全与权限边界

无权限门槛，但**解析用户输入时要警惕**：拼进请求的查询参数务必用 `URLSearchParams.set` 编码，别手拼字符串，以免参数注入；处理 `base` 与相对跳转时注意别造出开放重定向；`origin` 是判断是否同源的可靠依据。

## 生命周期与资源释放

`URL` / `URLSearchParams` 是普通对象，随作用域回收。仅当你用 `URL.createObjectURL`（在 Blob 页讲）时才涉及 `revokeObjectURL` 的释放义务，本族本身无资源泄漏点。

## 选型边界与兼容性

- **解析、构造、改参数、校验网址**：一律优先 `URL` + `URLSearchParams`，别再用正则手拆 query。
- **Node 老代码**：可能混用 `url.parse()`（已不推荐），新项目用全局 `URL`。
- **兼容性**：`URL` / `URLSearchParams` 全端可用，个别新属性以 BCD 为准。

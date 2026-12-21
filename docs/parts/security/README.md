---
tier: T0
---

# 安全模型

Web API 的可用性受到浏览器安全模型约束。接口存在并不表示当前页面一定有权调用，协议、来源、嵌入关系、响应头、用户授权和用户操作都会影响最终结果。

本分类聚焦约束所有 Web API 的平台安全机制；可直接调用的加密与凭据能力见[密码学与身份](/parts/crypto/)。

## API 与机制地图

末列「正文」：`○ 机制（本页）` = 透镜机制，只在概览讲、不立专题；直接给本组页面 = 已破格成页；`↗ [页面]` = 正文之家在别组。

| 领域 | 主要接口、策略与机制 | 作用 | 正文 |
| --- | --- | --- | --- |
| 来源隔离 | 同源策略、CORS、Origin、site | 限制不同来源之间读取数据和操作对象 | ○ 机制（本页） |
| 安全上下文 | Secure Contexts、Mixed Content | 将敏感能力限制在 HTTPS 等可信环境并阻止不安全资源 | ○ 机制（本页） |
| 本地与内网访问 | Local Network Access（原 Private Network Access）、`targetAddressSpace`、`Access-Control-Allow-Private-Network`、`treat-as-public-address` | 阻止公网页面静默访问用户本机与内网服务，已影响 Fetch、XHR 与后续的 WebSocket | [本地与内网访问](/parts/security/lna) |
| 权限查询 | Permissions API：`navigator.permissions`、`PermissionStatus` | 查询部分受保护能力的授权状态和变化 | ○ 机制（本页） |
| 嵌入权限 | Permissions Policy | 控制当前页面和 iframe 可以使用哪些能力 | ○ 机制（本页） |
| 用户操作 | User Activation API、`navigator.userActivation` | 判断调用是否由近期真实用户操作触发 | ○ 机制（本页） |
| 内容执行策略 | Content Security Policy、Subresource Integrity | 限制资源加载和脚本执行，校验外部资源完整性 | ○ 机制（本页） |
| DOM 注入防护 | Trusted Types、`TrustedHTML`、`TrustedScriptURL` | 把危险 DOM 注入点限制为经过策略处理的值 | [Trusted Types](/parts/security/trusted-types) |
| 跨上下文通信 | `postMessage()`、Channel Messaging、Broadcast Channel | 在窗口和 Worker 之间通信，需要验证来源和消息结构 | ↗ [消息通信](/parts/fundamentals/messaging) |
| 跨源隔离 | COOP、COEP、CORP、CORS | 隔离浏览上下文和资源，启用 SharedArrayBuffer 等能力 | ○ 机制（本页） |
| 第三方存储 | Storage Access API、Cookie 属性 | 管理嵌入场景下受隐私策略限制的存储访问 | [广告与隐私](/parts/security/privacy)（子项） |
| 广告与隐私沙箱 | Topics、Attribution Reporting、Private State Token、Shared Storage、Fenced Frames | 迁移或替代第三方 Cookie 的跨站追踪与广告能力 | [广告与隐私](/parts/security/privacy) |

## 使用原则

- 把权限拒绝、权限被撤销和接口不可用视为正常业务分支。
- 只在实际需要时申请权限，并向用户说明用途。
- 不要把 CORS 当作身份认证或服务端访问控制。
- 使用 `postMessage()` 时明确指定目标 origin，并验证消息的 `origin`、来源和结构。
- 对剪贴板、媒体设备、文件和硬件能力采用最小权限原则。

## 相关专题

- [广告与隐私](/parts/security/privacy)
- [密码学与身份](/parts/crypto/)
- [网络与数据传输](/parts/getData/)
- [数据存储与缓存](/parts/storage/)
- [设备与传感器](/parts/device/)
- [并发、后台与推送](/parts/workers/)

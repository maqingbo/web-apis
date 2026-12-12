---
tier: T0
---

# 密码学与身份

浏览器把加密原语与用户身份凭据收敛成几组可直接调用的 API：Web Crypto 提供标准密码算法（随机数、摘要、加解密、签名与密钥管理），WebAuthn 与 Credential Management 负责公钥凭据的注册、认证与托管。它们既是独立能力，也是「安全模型」中身份与信任判断的技术底座。

> 本节是 Web Crypto、WebAuthn 与 Credential Management 的正文之家；跨域、CORS、安全上下文等约束见[安全模型](/parts/security/)。

## API 与机制地图

下面的地图表示本分类计划覆盖的知识范围，不代表每一项都已经有独立文章。

| 领域 | 主要接口与 API | 作用 |
| --- | --- | --- |
| 安全随机数 | `crypto.getRandomValues()` | 生成加密安全的随机整数 |
| 标准密码算法 | Web Crypto：`SubtleCrypto` | 摘要、HMAC、AES、RSA、ECDSA 等的加解密、签名与密钥操作 |
| 密钥管理 | `CryptoKey`、密钥生成与派生 | 创建、派生、导出与比较密钥材料 |
| 无密码认证 | Web Authentication（WebAuthn）：`navigator.credentials`、`PublicKeyCredential` | 用平台或外部认证器完成公钥注册与断言 |
| 凭据托管 | Credential Management API | 管理密码、联合登录与公钥凭据的存储与调用 |

## 使用原则

- 密码学安全性取决于算法选择、密钥长度与密钥管理，而非仅正确调用 `SubtleCrypto`。
- WebAuthn 依赖安全上下文（HTTPS）与用户激活；注册（create）与认证（get）是两个不同流程。
- 不要把 Web Crypto 当作业务鉴权：服务端仍须独立校验凭据与会话。

## 相关专题

- [安全模型](/parts/security/)
- [网络与数据传输](/parts/getData/)
- [服务端与运行时](/parts/server/)

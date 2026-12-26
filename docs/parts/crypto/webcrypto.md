---
tier: T2
---

# Web Crypto

在浏览器里做加密，过去要么引一坨质量参差的 JS 库、要么干脆不做。**Web Crypto** 把标准密码原语做成原生异步接口：`crypto.getRandomValues()` 提供 CSPRNG 随机数，`crypto.subtle`（**SubtleCrypto**）做摘要、加解密、签名验签与密钥管理，底层走浏览器 / 系统的实现。它是 [WebAuthn](/parts/crypto/identity) 等技术底座，也是前端做端到端加密、完整性校验的正路。门槛不在调用，而在**选对算法、管对密钥**。

**今天你通常会在这些地方用到它：**

- 生成随机 ID / token / 盐（`getRandomValues`，别用 `Math.random`）。
- 端到端加密后上传、解密下载（AES-GCM）。
- 签名验签、完整性校验（SHA-256、ECDSA / RSA）。
- 从口令派生密钥（PBKDF2 / HKDF）。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 安全随机 | `crypto.getRandomValues()` | 填充加密安全的随机字节 |
| 摘要 / HMAC | `subtle.digest()`、`sign()` / `verify()`（HMAC） | 哈希与消息认证 |
| 对称加解密 | `generateKey({ name:'AES-GCM' })`、`encrypt()` / `decrypt()` | AES-GCM / AES-CBC 等 |
| 非对称 | `RSASSA-PKCS1-v1_5`、`RSA-OAEP`、`ECDSA`、`ECDH` | 签名 / 密钥交换 |
| 密钥管理 | `importKey()` / `exportKey()` / `deriveBits()`、`CryptoKey`（`extractable`、`usages`） | 导入导出、派生、限定用途 |

> 完整算法与参数见 [MDN Web Crypto API](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_Crypto_API)。

## 宿主作用域

- **Window**：可用，**但仅安全上下文**——HTTP 下 `crypto.subtle` 为 `undefined`。
- **Worker**：可用（含 Service Worker）。
- **服务端运行时**：Node / Deno / Bun 提供 Web Crypto 子集（`globalThis.crypto` / `crypto.webcrypto`），细节留意差异。

## 执行模型

SubtleCrypto 一律返回 Promise（异步），`getRandomValues` 同步。算法由字符串 name + 参数对象指定，AES-GCM / AES-CBC 需要 `iv`（GCM 还需 `tagLength`），ECDSA / HMAC 用具体 `namedCurve` / `hash`。

## 使用前提与边界

- **安全上下文必需**：非 HTTPS 拿不到 `subtle`。
- **前端加密 ≠ 鉴权**：客户端能加能解，绝不能当服务端信任根；密钥若下发到前端就不算"服务端保密"。
- **别自造**：优先 AES-GCM / ECDSA / SHA-256，**不要用 AES-ECB**（不安全）、不要自己拼轮次；`iv` / `salt` 必须随机且不重用。
- **密钥导出**：`extractable: false` 可让密钥导出不了、只在本地用——敏感场景的默认更稳。

## 选型边界与兼容性

- **用户密码要存服务端**：用 Argon2 / bcrypt，**不在浏览器"哈希密码"当保护**——那是另一回事。
- JWT / JWE：`jose` 库封装 Web Crypto。
- 需要 XSalsa20-Poly1305 等更现代原语：`libsodium-wrappers`。
- 兼容：主流算法在各现代浏览器稳定，`deriveBits` 曲线等细节以 BCD 为准。

## 生态与常见上层库

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| jose（非标准） | 基于 Web Crypto 的 JWT / JWS / JWE，跨端 | 处理令牌 |
| libsodium-wrappers（非标准） | 高级 / 现代加密原语集 | 需要 Web Crypto 没内置的算法 |
| 原生 SubtleCrypto | 无依赖、够用 | 常规哈希 / AES-GCM / 签名 / 派生 |

## 最小示例

```js
async function encrypt(plain, key, iv) {          // key 由 generateKey/importKey 得到
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain));
  return data;
}
const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 },
  true, ['encrypt', 'decrypt']);
```

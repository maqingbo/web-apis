---
tier: T1
---

# Trusted Types

> 📌 DOM 注入防护：Trusted Types 把 `innerHTML`、`outerHTML`、`insertAdjacentHTML`、`document.write` 等 sink 收紧为只接受 `TrustedHTML`（以及 `TrustedScriptURL` / `TrustedScript`），只有策略里注册的 sanitizer / policy 产出的值才被放行，从源头堵 DOM XSS。需配合 CSP 的 `require-trusted-types-for` 指令，与 `DOMPurify` 等库协同。

<!-- 骨架：本轮只立页面与定位导语，正文待填 -->

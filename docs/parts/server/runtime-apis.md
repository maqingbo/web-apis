---
tier: T1
---

# 运行时系统能力

> 📌 浏览器之外运行时（Node.js / Bun / Deno / 边缘运行时）的系统能力：读环境变量与密钥、`node:fs` 文件系统 I/O、`node:net` / `node:dgram` 底层套接字、`child_process` / `spawn` 子进程管理。四者都**不是 Web 标准**，换一个运行时就要换写法——主线是可移植性：优先用 Fetch / Streams / Web Crypto 等标准 API，把系统调用收敛到少数适配层，并显式关闭进程、套接字与文件句柄。

<!-- 骨架：本轮只立页面与定位导语，正文待填 -->

---
tier: T1
---

# Web Workers

> 📌 在页面主线程之外运行脚本：用 `Worker` 创建专用线程，靠 `postMessage` / `MessagePort` 与主线程双向通信，支持模块 Worker 与 `importScripts`，由 `DedicatedWorkerGlobalScope` 承载生命周期；`SharedWorker` 多上下文共享作子节。结构化克隆、transferable、SharedArrayBuffer/Atomics 见[字节与内存](/parts/fundamentals/memory)，`postMessage` 机制见[消息通信](/parts/fundamentals/messaging)。

<!-- 骨架：本轮只立页面与定位导语，正文待填 -->

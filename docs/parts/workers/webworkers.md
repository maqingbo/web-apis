---
tier: T1
---

# Web Workers

JS 单线程——重计算会把页面卡成幻灯片。**Web Workers** 让脚本在独立线程跑：主线程 `new Worker(url)` 起一个线程，靠 `postMessage` / `onmessage` 互发消息，用结构化克隆传数据、transferable 转移 `ArrayBuffer` 所有权。`Worker` 归当前页面（Dedicated），`SharedWorker` 可被多同源上下文共享；Service Worker 是另一套东西，单列在 [Service Worker](/parts/workers/serviceworker)。

**今天你通常会在这些地方用到它：**

- 大 JSON / CSV 解析、压缩、哈希、编解码预处理。
- 图像处理、加密、差分 / 比对。
- 把重算法从主线程挪走，避免掉帧（见 [渲染时机与调度](/parts/performance/render-scheduling)）。
- 跨同源标签页共享一条逻辑（`SharedWorker`）。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 专用线程 | `Worker`、`DedicatedWorkerGlobalScope`、`new Worker(url, { type:'module' })` | 一个页面一个后台线程 |
| 通信 | `worker.postMessage()` / `self.postMessage()`、`onmessage`、`MessagePort` / `MessageChannel` | 主线程与 Worker 互发 |
| 共享线程 | `SharedWorker`、`SharedWorkerGlobalScope`、`onconnect` | 多同源上下文共享 |
| 脚本 | `importScripts()`（classic）或 `import`（module worker） | 加载依赖 |
| 终止 | `worker.terminate()` | 结束线程 |

> 完整用法见 [MDN Web Workers API](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_Workers_API)。

## 宿主作用域

- **Window**：主线程创建 Worker。
- **Worker 内**：Dedicated Worker 里不能再建 Dedicated Worker；`SharedWorker` 与主文档同源。
- **服务端运行时**：Node 的 `worker_threads` 是**另一套 API**，不等同 Web Worker；Deno / Bun 各有实现，跨端留意。

## 执行模型

消息传递（事件驱动）、非共享内存：默认每次 `postMessage` 走结构化克隆（大对象成本高）。要零拷贝传 `ArrayBuffer` 用 transferable；真要共享内存用 `SharedArrayBuffer` + `Atomics`（见 [字节与内存](/parts/fundamentals/memory)，要求跨源隔离）。

## 资源与释放

Worker 是常驻线程，用完 `terminate()`；忘关会一直占内存与 CPU。`MessageChannel` 的 port 用完 `close()`。

## 使用前提与边界

- Worker **没有 DOM**：不能直接操作页面，算完把结果 `postMessage` 回主线程再渲染。
- 脚本来源受同源策略约束（跨域 Worker 需用 Blob URL 绕过）。
- `SharedWorker` 支持度不一（Safari 长期缺席）——用前查 BCD。

## 选型边界与兼容性

- 要"离线 / 拦截网络"：用 [Service Worker](/parts/workers/serviceworker)，不是普通 Worker。
- 音频 / 渲染管线里跑受限低延迟代码：用 Worklet（见 [Web Audio](/parts/av/webaudio)），不是 Worker。
- 只是异步、不需要并行：用 Promise / 微任务即可。
- 兼容：Dedicated Worker 全平台；`type: 'module'` Worker 与 `SharedWorker` 各家有差——以 BCD 为准。

## 最小示例

```js
// 主线程
const worker = new Worker(new URL('./heavy.worker.js', import.meta.url), { type: 'module' });
worker.onmessage = (e) => render(e.data);
worker.postMessage(bigData, [bigData.buffer]);   // transferable：转移 ArrayBuffer 所有权，零拷贝
// heavy.worker.js
self.onmessage = (e) => self.postMessage(process(e.data));
```

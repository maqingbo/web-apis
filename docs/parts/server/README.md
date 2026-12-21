---
tier: T0
---

# 服务端与运行时

浏览器之外的 JavaScript 运行时（Node.js、Bun、Deno、边缘运行时等）除了实现一部分 Web 标准 API，还提供访问操作系统能力的接口：环境变量、文件系统、底层套接字和子进程。这些能力大多来自运行时自身的模块，不属于 W3C / WHATWG 的浏览器标准，换一个运行时往往就要换一套写法。

下面的 API 地图是本组相关的知识全景（含跨引）。末列「正文」标出该族正文之家：直接给本组页面即本组覆盖；`↗ [页面]` = 正文之家在别组，此处仅备查；`○ 机制` = 不立专题、只在概览讲。

## API 地图

| 类型或能力 | 主要接口与 API | 用途 | 正文 |
| --- | --- | --- | --- |
| 环境变量 | `process.env`、`Bun.env`、`Deno.env`；边缘运行时多通过 bindings 注入配置 | 读取部署配置和密钥，避免把敏感值写进代码 | [运行时系统能力](/parts/server/runtime-apis) |
| 文件系统 I/O | `node:fs` / `node:fs/promises`、`Bun.file()`、`Deno.readTextFile()` | 读写本地文件、处理流式文件和静态资源 | [运行时系统能力](/parts/server/runtime-apis) |
| 底层网络套接字 | `node:net`、`node:dgram`、`Bun.listen()`、`Deno.connect()`、Workers `connect()` | 建立 TCP / UDP 连接，实现 HTTP 之外的协议客户端与服务端 | [运行时系统能力](/parts/server/runtime-apis) |
| 子进程管理 | `node:child_process`、`Bun.spawn()`、`Deno.Command` | 启动外部程序，管理标准输入输出、信号和退出状态 | [运行时系统能力](/parts/server/runtime-apis) |
| 运行时互操作 | WinterTC 推动对齐的 Web API：Fetch、Streams、URL、TextEncoder / TextDecoder、Web Crypto、`AbortController` | 让同一份代码在不同运行时里保持一致行为 | ○ 机制（见下「与浏览器 API 的边界」） |

## 与浏览器 API 的边界

| 维度 | 浏览器 | 服务端 / 边缘运行时 |
| --- | --- | --- |
| 全局对象 | `window`、`self`、`DedicatedWorkerGlobalScope` | `globalThis`、`process`、`Deno`、`Bun` 等，随运行时而变 |
| 界面能力 | DOM、CSSOM、Canvas、媒体元素、设备权限 | 通常没有 DOM 和 UI，也没有浏览器权限模型 |
| 系统能力 | 受沙箱限制，只能经用户授权访问有限能力 | 可直接读写文件、监听端口、启动子进程（边缘运行时常刻意裁剪） |
| 标准来源 | W3C / WHATWG 等 Web 标准 | 运行时自有模块为主，Web 标准 API 只是其中一层 |

WinterTC 是 Ecma International 下推动 Web 运行时互操作的技术委员会，目标是让不同服务端运行时对同一批 Web 标准 API 的实现保持一致。判断一段代码能否跨端复用时，先区分它依赖的是**标准化的 Web API**，还是**某个运行时私有的系统接口**：前者可移植，后者需要适配层或替换实现。

## 选择时关注什么

1. 目标运行时是否提供该能力：边缘环境（如 Cloudflare Workers）通常不提供传统文件系统和子进程。
2. 接口是同步、Promise 还是流：文件与网络 I/O 的背压和取消方式直接决定资源占用。
3. 生命周期与权限：进程、套接字、子进程句柄都需要显式关闭，避免连接和文件描述符泄漏。
4. 可移植性：优先使用 Fetch、Streams、Web Crypto、`AbortController` 等标准 API，把系统调用收敛到少数适配模块。

## 相关专题

- [基础与数据模型](/parts/fundamentals/)
- [网络与数据传输](/parts/getData/)
- [字节与内存](/parts/fundamentals/memory)
- [安全模型](/parts/security/)

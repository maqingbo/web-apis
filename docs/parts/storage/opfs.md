---
tier: T1
---

# Origin Private File System（OPFS）

数据库和键值存储之外，有些场景要的是"**真正的文件**"：随机读写、按偏移 seek、大文件分块、甚至 Worker 里的同步高速 IO。过去浏览器只有两条路——`File System Access` 让用户选择真实磁盘文件（弹权限框，见 [Blob 与文件](/parts/fundamentals/blob-file)），或者把大块数据塞 IndexedDB（数据库语义，不适合顺序流式写）。**应用私有的、不惊动用户的文件系统**是个空档。

**OPFS**（File System Access 规范的一部分，2022 年前后 Chromium 率先落地）补上了：每个源有一个**浏览器私有管理**的文件系统，用户看不见、不弹权限框，文件句柄支持异步读写，Worker 里还有**同步访问句柄**（`createSyncAccessHandle`）——这正是 SQLite over WebAssembly 能在浏览器里跑起来的关键底座。

**今天你通常会在这些地方用到它：**

- **SQLite-WASM**：把数据库文件放进 OPFS，用同步句柄高性能读写。
- **音视频编辑临时文件**：大文件分块写入、seek 随机访问。
- **模型 / 大资源分块缓存**：比 IndexedDB 更接近文件语义的落盘。
- **Worker 内高性能 IO**：同步句柄避免异步调度开销。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 入口 | `navigator.storage.getDirectory()` | 拿到 OPFS 根目录句柄 |
| 目录与句柄 | `FileSystemDirectoryHandle`、`getFileHandle(name, { create })`、`getDirectoryHandle()` | 树状目录结构与文件句柄 |
| 异步读写 | `handle.getFile()`、`createWritable()` | Promise 化读写文件内容 |
| 同步读写 | `createSyncAccessHandle()`（**仅 Worker**）、`read()/write()/flush()/truncate()` | 同步阻塞但极快的字节级读写 |

> 完整用法见 [MDN Origin Private File System](https://developer.mozilla.org/zh-CN/docs/Web/API/File_System_API/Origin_private_file_system)。句柄可存进 [IndexedDB](/parts/storage/indexDB) 以便下次复用。

## 宿主作用域

- **Window**：异步部分可用。
- **Worker**：全量可用；**同步句柄只在 Worker 里存在**（主线程禁止阻塞 IO）。
- **服务端运行时**：不提供。浏览器支持上，Chromium 系最完整，Firefox / Safari 支持核心部分，同步句柄支持以 BCD 为准。

## 异步与取消

主路径是 Promise（`getFileHandle` / `createWritable`）；同步句柄是例外——同步 API，用完必须 `close()`，否则文件一直被锁。写入用完要 `close()` / `flush()`，数据才落盘。

## 安全与权限边界

- **源私有**：别的源读不到；用户也看不到这些文件（非"真实磁盘"）。
- **无需用户授权**：与 File System Access（要选文件）不同，OPFS 不弹权限。
- 配额走[配额与持久化](/parts/storage/quota)体系，受存储压力回收。

## 生命周期与资源释放

文件随源存续；句柄是轻量对象，可序列化存 IndexedDB 跨会话复用。同步句柄必须显式 `close()`——这是本族最主要的资源点。

## 选型边界与兼容性

- **应用私有文件 / 随机读写 / 同步 IO**：OPFS。
- **要操作用户真实磁盘文件**：File System Access（见 [Blob 与文件](/parts/fundamentals/blob-file)，仅 Chromium 系）。
- **结构化查询**：[IndexedDB](/parts/storage/indexDB)。
- **兼容性**：较新 API，务必特性检测（`navigator.storage.getDirectory` 是否存在），必要时回退 IndexedDB。

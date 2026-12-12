---
tier: T1
---

# Blob 与文件

早年 JavaScript 想在内存外表示一块"文件级数据"很难：只能用 base64 字符串塞来塞去（体积膨胀、还要编解码开销），大文件和流式数据根本表达不了，更别说"让用户选个文件传上去"——浏览器缺一等公民级的二进制数据对象。

HTML5 的 **File API**（约 2010）补上了 `Blob`/`File`/`FileReader`，`createObjectURL` 又给一块二进制发了个能被 `<img>`、`<a>` 直接引用的地址；再晚些，**File System Access API**（WICG，2019 年起在 Chromium 落地）才让网页能选择、读写本地文件与目录。于是"数据本身（Blob）— 引用（对象 URL）— 进出磁盘（input / 拖放 / FS Access）"这条链路才凑齐。

**今天你通常会在这些地方用到它：**

- **上传预览**：用户选图后用 `URL.createObjectURL(file)` 塞进 `<img>`。
- **下载生成内容**：把导出结果做成 `Blob`，用对象 URL + `<a download>` 存盘。
- **大文件分片 / 断点续传**：`Blob.slice()` 切块。
- **录制与导出**：`MediaRecorder` 产的音视频、Canvas 导出的图都是 Blob。
- **持久存储**：把 Blob/File 直接存进 IndexedDB。
- **读写本地文件**：支持的浏览器里用 File System Access 选目录、写回文件。
## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 不可变二进制 | `Blob`、`Blob.slice()`、`Blob.stream()`、`Blob.text()` / `arrayBuffer()` | 带 MIME 的不可变二进制块；可读成文本 / 字节，或切成流 |
| 文件 | `File`、`FileList`、`<input type="file">` | Blob 的子类，多带文件名和修改时间；input 让用户选文件 |
| 读取 | `FileReader`、拖放 `DataTransfer.files` | 把文件读成文本 / dataURL（新代码优先 `Blob.text()` / `arrayBuffer()`） |
| 对象引用 | `URL.createObjectURL()`、`URL.revokeObjectURL()` | 给 Blob 发一个临时 URL 喂给 `<img>` / `<a>`；用完必须 revoke |
| 本地读写 | File System Access：`showOpenFilePicker()`、`showSaveFilePicker()`、`FileSystemFileHandle` | 选择、读取、写回本地文件 / 目录（需用户手势 + 安全上下文） |
| 压缩 | `CompressionStream`、`DecompressionStream` | 对流式数据做 gzip / deflate 压缩、解压 |

> 完整接口与用法见 [MDN Blob](https://developer.mozilla.org/zh-CN/docs/Web/API/Blob)。

## 宿主作用域

- **Window**：全部可用。
- **Worker**：`Blob` / `File` / 对象 URL 可用。
- **服务端运行时**：Node / Deno / Bun 已提供 `Blob`、`File`（WinterTC 对齐），但**文件选择器、File System Access 是浏览器专有**，服务端无对应概念。

## 异步与取消

`FileReader` 走事件回调（较老）；`Blob.text()` / `arrayBuffer()` 返回 Promise（优先用）。File System Access 全异步 Promise，且支持 `AbortSignal`（用户取消选择即 abort）。大文件别整块读进内存，用 `Blob.stream()` 走 [Streams](/parts/fundamentals/streams) 分块处理。

## 安全与权限边界

- 对象 URL 与创建它的**同源**绑定，但同页任意脚本都能访问，别把它当访问控制。
- File System Access 必须在**安全上下文**下、由**用户手势**触发选择器，且读写要权限授权（`queryPermission` / `requestPermission`）。
- 跨源获取的 `Blob` 仍受 fetch/CORS 约束。

## 生命周期与资源释放

- **对象 URL 必须 `revokeObjectURL()`**：循环里创建不释放会持续占内存，是这族最典型的泄漏点。
- 文件句柄的持久权限可存进 IndexedDB，下次 `queryPermission` 复用，不必每次重选。
- `Blob` 本身不可变、随作用域回收。

## 选型边界与兼容性

- **要显示 / 下载**：对象 URL + `<a download>`。
- **上传**：把 `File`/`Blob` 放进 `FormData`（见网络与数据传输）。
- **读文本或字节**：用 `Blob.text()` / `arrayBuffer()`，新代码别再写 `FileReader`。
- **写回本地文件**：只有 File System Access 能做——但**仅 Chromium 系**支持，Safari / Firefox 支持有限，需降级方案（如下载回传）。
- **兼容性**：`Blob`/`File`/对象 URL 全端广；FS Access 与压缩以 BCD 为准。

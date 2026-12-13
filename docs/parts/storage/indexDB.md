---
tier: T2
---

# IndexedDB

Web Storage 只能存字符串：同步、容量约 5MB、没有查询和索引。一旦要在浏览器里存"成百上千条记录、按字段查、带事务保证"，它就彻底不够用——而浏览器又确实需要这样一个本地的结构化仓库（离线应用、邮件客户端、草稿箱、大量缓存数据）。

**IndexedDB**（W3C，2010 年前后落地）就是为此设计的：一个**异步、事务型**的对象数据库——按"数据库 → 对象仓库 → 记录"组织，可以建**索引**按任意字段查，所有读写都包在**事务**里，容量走配额体系（可达 GB 级）。它是浏览器里唯一同时满足"结构化 + 大容量 + 事务"的存储，也因此是复杂度最高、最容易用错的一个。

**今天你通常会在这些地方用到它：**

- **离线优先应用**：邮件、笔记、文档编辑器的本地数据仓。
- **大量结构化数据**：草稿、聊天记录、离线地图瓦片元数据。
- **大文件 / Blob 存储**：音频片段、导出文件（配合 [Blob 与文件](/parts/fundamentals/blob-file)）。
- **SW 的数据持久层**：Service Worker 里没有 Web Storage，IndexedDB 是唯一选择。

> **类比**：像**浏览器里的图书馆**——数据库是馆、对象仓库是书架、记录是书，**索引是卡片目录**（按作者、按年份查），**事务是借还登记本**（一笔登记要么全记上、要么不记）。注意它不是关系数据库：没有 SQL、没有 join，书架上放的是"整本对象"，不是分列的表格。

## 一、能力地图

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 连接 | `indexedDB.open(name, version)`、`IDBOpenDBRequest`、`onupgradeneeded` | 打开 / 创建库；版本变化触发迁移 |
| 事务 | `db.transaction(stores, mode)`、`IDBTransaction`、`oncomplete` / `onerror` / `onabort` | 所有读写唯一的入口；自动提交 |
| 对象仓库 | `IDBObjectStore`、`put()/add()/get()/delete()/getAll()`、`createObjectStore()` | 存取整对象记录，指定主键 |
| 索引与游标 | `createIndex()`、`IDBIndex`、`openCursor()` / `openKeyCursor()`、`IDBKeyRange` | 按非主键字段查询、范围遍历 |
| 版本管理 | `db.version`、`versionchange` 事件、`onblocked` | schema 只能随版本升级改 |
| 配额与持久化 | `navigator.storage.estimate()/persist()`（见[配额与持久化](/parts/storage/)） | 大容量与"别清我的数据" |

> 完整用法见 [MDN IndexedDB API](https://developer.mozilla.org/zh-CN/docs/Web/API/IndexedDB_API)。

- **宿主作用域**：Window、Dedicated / Shared / Service Worker 都可用（SW 里它是唯一持久存储）；服务端运行时不提供。
- **异步与取消**：事件驱动 + 事务自动提交；没有 AbortSignal，用 `transaction.abort()` 回滚。
- **安全与策略边界**：同源隔离；受配额与存储压力回收约束，`persist()` 可申请不被清除。
- **生命周期与释放**：连接要监听 `versionchange` 主动 `close()`，否则会**阻塞**别的标签页升级。

## 二、心智模型与底层机制

沿着"图书馆"这个模型，抓三条，后文所有坑都由它推出：

1. **一切读写必须走事务**。不存在"直接操作仓库"的 API——先 `db.transaction()` 开事务，再从事务上拿仓库对象。事务是原子性的：任一请求失败整批回滚。
2. **事务是"自动提交"的**。当控制权回到事件循环（本次任务结束），浏览器认为"这批请求都排完队了"，事务随即提交并失活。这意味着**在事务回调里跨 `await` 继续发请求，事务已经死了**——这是 IndexedDB 第一大坑（下面拆解）。
3. **结构变更只能靠版本迁移**。建仓库、建索引只能发生在 `onupgradeneeded` 里（版本号变化的 `versionchange` 事务内）；运行期只放数据，不动结构。

## 三、关键机制逐段拆解

### 1. 事务自动提交：`await` 会"杀死"事务
IndexedDB 的请求回调是**任务**，事务在**任务之间**检查是否还有排队请求——控制权一旦回到事件循环，事务提交、之后再用就抛 `TransactionInactiveError`。

```js
// 机制：同一事务内不能跨 await 排队新请求
const tx = db.transaction('notes', 'readwrite');
const store = tx.objectStore('notes');
store.put(note1);
await someOtherPromise();            // 控制权离开，事务提交、失活
store.put(note2);                    // ❌ TransactionInactiveError
```

对策：把同一事务的请求**同步连排**；需要跨异步编排时换多个事务，或用封装库（见生态）。

### 2. 版本迁移是改结构的唯一窗口
`indexedDB.open(name, version)` 的版本号变大 → 触发 `onupgradeneeded`，此时才允许 `createObjectStore` / `createIndex` / 删除。迁移代码要**幂等**（重入安全），按旧版本号分步升级；升级会拿 `versionchange` 锁，**其他标签页若还开着旧连接，升级会被 `onblocked` 卡住**——必须让所有连接在 `versionchange` 事件里 `close()`。

### 3. 索引与游标：非主键查询
`createIndex('byAuthor', 'author')` 之后，`index.get('鲁迅')` / `openCursor(IDBKeyRange.bound(a, b))` 才能按字段查和范围遍历。没建索引就只能全量 `getAll()` 后内存过滤。游标是惰性的：逐条回调，适合大结果集流式处理。

### 4. 存的是"结构化克隆"的整对象
记录通过[结构化克隆](/parts/fundamentals/memory)存入：Map/Set/Date/ArrayBuffer/Blob 都能存，**函数、DOM 节点不能**（抛 `DataCloneError`）。主键用 `keyPath` 指定字段，或 `autoIncrement` 自增，或 out-of-line 手动给键。

### 5. 配额、持久化与被回收
容量走配额体系（可达 GB 级，`estimate()` 可查）；存储压力下**未持久化**的源可能被整体清掉，重要数据调 `navigator.storage.persist()`。别把 IndexedDB 当"永不会丢"的服务端——它仍是客户端副本。

### 6. 与其它存储的分工
键值小配置 → [Web Storage](/parts/storage/webStorage)；缓存网络响应 → [Cache API](/parts/storage/cache)；站点私有文件系统 → OPFS（见存储组概览）。IndexedDB 管"结构化业务数据"这一层。

## 四、决策与选型

| 场景 | 选择 | 理由 |
| --- | --- | --- |
| 少量字符串配置 | [Web Storage](/parts/storage/webStorage) | 同步一行搞定，别上数据库 |
| 结构化 / 大量 / 要索引与事务 | IndexedDB | 唯一满足的本地存储 |
| 缓存 Request/Response | [Cache API](/parts/storage/cache) | 语义就是为 HTTP 资源设计 |
| 大文件读写、像文件系统 | OPFS / File System Access | 文件语义比数据库直 |
| 不想写回调地狱 | 生态库（Dexie / idb） | 把事件模型包成 Promise/链式 |

## 五、常见陷阱与排错

- **`TransactionInactiveError`**：事务里跨 `await`（见机制 1），症状是"偶发报错"，因为只有异步编排后才触发。
- **升级被卡住**：新版本 `onupgradeneeded` 不执行、`onblocked` 触发 → 某个旧标签页没 `close()`。让所有连接监听 `versionchange` 自动关闭。
- **忘写 `onerror`**：请求失败静默无感知；事务 `onabort` 与请求级 `onerror` 都要接。
- **把函数 / DOM 存进去**：结构化克隆直接抛错；存可序列化数据。
- **以为有 join**：没有关系代数，关联查询要自己按游标组织。
- **同步阻塞错觉**：API 是异步的，但大 `getAll` 会占大量内存与反序列化时间，注意分页游标。

## 六、性能与资源

- **游标分页**优于一次性 `getAll()`，控制内存峰值。
- **索引不是免费的**：每建一个索引，写入都要多维护一份目录——别给所有字段都建。
- **大 Blob 直接存**（结构化克隆支持），别转 base64 字符串（体积膨胀 ~33%）。
- **事务粒度**：把相关写操作合成一个事务既保证原子性也减少提交开销；无关操作分开，避免长事务阻塞他人。
- **可观测**：`estimate()` 看用量；结合 Performance 排查反序列化开销。

## 生态与常见上层库

原生 IndexedDB 是回调 + 事务模型，直接裸写很容易踩事务坑，因此生态活跃：

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| Dexie | 完整封装：链式查询、类型、迁移、 observe | 业务数据层较复杂、要类 ORM 体验 |
| idb | 轻量 Promise 包装，几乎零抽象 | 只想消除回调、保留原生语义 |
| localForage | 统一 Web Storage / IndexedDB / WebSQL 接口 | 想要"异步 localStorage"的简单键值升级 |

> 都是"封装 IndexedDB 这一原生 API"的库，不占独立正文页。

## 延伸阅读

- 规范：Indexed Database API（W3C）。
- MDN：IndexedDB API、Using IndexedDB、`IDBTransaction`、`onupgradeneeded`。
- 站内相关：[字节与内存](/parts/fundamentals/memory)（结构化克隆与 transferable）、[Blob 与文件](/parts/fundamentals/blob-file)（大对象存储）、[Streams](/parts/fundamentals/streams)（异步模型对照）、[配额与持久化](/parts/storage/)（Storage API）。

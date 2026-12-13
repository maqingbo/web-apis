---
tier: T0
---

# 数据存储与缓存

客户端存储不是一个单一 API。选择方案时需要同时考虑数据规模、查询方式、事务要求、生命周期、线程可用性、清理策略，以及数据是否需要随网络请求发送。

## API 地图

| 能力 | 正文 | 主要接口与 API |
| --- | --- | --- |
| HTTP 状态 | [Cookie](/parts/storage/cookie) | `document.cookie`、`Set-Cookie`、Cookie Store API |
| 键值存储 | [Web Storage](/parts/storage/webStorage) | `localStorage`、`sessionStorage`、`StorageEvent` |
| 结构化数据库 | [IndexedDB](/parts/storage/indexDB) | `IDBFactory`、`IDBDatabase`、`IDBTransaction`、`IDBObjectStore`、`IDBIndex` |
| 请求响应缓存 | [Cache API](/parts/storage/cache) | `CacheStorage`、`Cache` |
| 配额与持久化 | [配额与持久化](/parts/storage/quota) | Storage API：`navigator.storage.estimate()`、`persist()` |
| 私有文件系统 | [OPFS](/parts/storage/opfs) | Origin Private File System、`navigator.storage.getDirectory()` |
| 第三方存储访问 | [安全模型](/parts/security/) | Storage Access API |

## 选择参考

| 需求 | 优先考虑 |
| --- | --- |
| 少量、可丢失的字符串配置 | [Web Storage](/parts/storage/webStorage) |
| 需要查询、索引或事务的数据 | [IndexedDB](/parts/storage/indexDB) |
| 离线保存网络响应 | [Cache API](/parts/storage/cache) |
| 必须随 HTTP 请求发送的状态 | [Cookie](/parts/storage/cookie) |
| 大文件或接近文件系统的读写 | [OPFS](/parts/storage/opfs) / File System Access |

浏览器可能根据配额、隐私策略和存储压力清理数据。重要业务数据不能只依赖客户端副本，还应考虑持久化授权、版本迁移、异常恢复和服务端同步。

## 深入

- [API 总索引](/parts/map/api-index)：全站归属与正文位置
- [并发、后台与推送](/parts/workers/)：Service Worker 与离线缓存策略
- [安全模型](/parts/security/)：第三方存储访问与存储分区

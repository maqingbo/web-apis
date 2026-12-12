# Web API 知识地图

系统梳理浏览器 API、运行机制与能力边界。

在线阅读：https://maqingbo.com/web-apis/

> 下面的「编写约定 / 内容进度 / 待写顺序」是**仓库维护文档，不会进入发布站点**。VitePress 只构建 `docs/`，因此进度看板、状态口径这类内容一律写在这里，不要放进 `docs/` 下的任何 `.md`。

## 编写约定

- **写 / 改任何 `docs/parts/` 正文前先读仓库根 `深度规范.md`**：它用 T0/T1/T2 三档锁定每篇的广度和深度，默认落 T1（1.5–3.5KB 能力地图，答清 7 问 + 边界，不贴 demo）；升 T2 是主动破格，需拍板。配套空白模板 `T0模板.md` / `T1模板.md` / `T2模板.md`，全站各族建议档位见 `分档归属表.md`。
- **`docs/parts/map/api-index.md` 是全站 API 的登记处**。一个 API 只有一个主归属，其他分类概览出现它时只作交叉引用，不重复展开。
- 分类概览里的「API 地图」是**计划覆盖范围**；新增或调整条目时，同步登记到 API 总索引，保持两处一致。
- 发布页面里只写读者需要的内容。避免出现「待写 / 待深化 / 建议处理 / 裁决 / 登记 / 看板 / 核实」这类编辑部口吻；需要说明某篇尚未完成时，统一用「专题待补」。
- 侧边栏分**四大块**，与 `docs/parts/map/README.md` 的 **13 分类表**保持一致（WebRTC 并入音视频与语音、Web Animations / View Transitions 归文档与界面、消息与推送归并发·后台·推送、Web Speech 归音视频、WebAssembly 与 Payment 作子项）：
  - **基础**：基础与数据模型（含原「平台基础 + 二进制数据与文件」，Streams / SAB 的唯一正文之家）
  - **核心能力**：文档与界面、网络与数据传输、数据存储与缓存、图形与渲染、音视频与语音、并发·后台·推送、设备与传感器、浏览器内建 AI
  - **安全与观测**：密码学与身份、安全模型、性能与观察
  - **平台扩展**：服务端与运行时

## 内容状态口径

> 口径与深度分档统一，见仓库根 `深度规范.md`。**不再用行数当深度代理**（旧「成文 = 90 行以上」作废）；行数只作粗略进度参考，是否达标以"所属档位该写段落是否写全、边界与 7 问是否答清"为准。

| 口径 | 含义 | 判定方式 |
| --- | --- | --- |
| 达标 | 已按所属档位（T1 / T2）写全段落、答清边界与 7 问 | 对照 `深度规范.md` 骨架逐段核对 |
| 待深化 | 有骨架但段落缺失或边界没讲透 | 部分 7 问 / 边界未覆盖 |
| 待写 | 地图已登记，尚无文章 | 0 字节占位文件 |
| 机制 | 不立专题，只在 T0 概览与相关文章中交叉引用 | 如同源策略、CORS、Permissions Policy |

统计（不含 16 篇分类概览 README 与 `docs/parts/map/全景图chart配置代码.md`）：

| 状态 | 数量 |
| --- | --- |
| 达标（按档位写全，多为粗略进度口径） | 7 |
| 待深化 | 15 |
| 待写（0 字节占位） | 7 |

## 空页与占位看板

「侧边栏 = 是」的行，读者现在点进去是空白页；补写还是暂时摘链，从这里决策。

| 文件 | 主题 | 侧边栏 | 建议处理 |
| --- | --- | --- | --- |
| `docs/parts/getData/fetch.md` | Fetch API | 是 | 优先补写：网络主线的核心，且 XHR 已达标可做对照 |
| `docs/parts/storage/indexDB.md` | IndexedDB | 是 | 优先补写：本地优先与大数据量场景的前置 |
| `docs/parts/storage/cache.md` | Cache API | 是 | 与 Service Worker 一并写，单独写容易空泛 |
| `docs/parts/av/audio.md` | Web Audio | 是 | 建议拆为「媒体元素」与「Web Audio」两篇 |
| `docs/parts/av/video.md` | 媒体元素 | 是 | 同上，先合并成一篇也可 |
| `docs/parts/rtc/webRTC.md` | WebRTC | 是 | 依赖 `MediaDevices` 与 Streams，排在两者之后；归「音视频与语音」 |
| `docs/parts/storage/webStorage.md` | Web Storage（30 B 提纲） | 是 | 最短路径可补齐的一篇 |
| `docs/parts/document/htmlDragAndDrop.md` | 拖放 | 否 | 暂不入侧边栏，可并入文档与界面专题 |

## 待写顺序建议

按依赖关系排，不按字母序：先写被多个领域引用的底座，再写场景 API，读者才不会在专题里遇到未解释的前置概念。

| 批次 | 主题 | 为什么先写 |
| --- | --- | --- |
| 第一批 | Streams、`AbortController`、URL、`FormData` | 平台基础层，Fetch / Service Worker / WebCodecs 全部依赖 |
| 第二批 | Fetch、Web Storage、IndexedDB | 网络与存储的日常主线，可顺带清掉 30 B 占位 |
| 第三批 | Service Worker、Cache API、Push / Notifications、Manifest | 串成一条完整的离线与应用化链路 |
| 第四批 | 媒体元素、Web Audio、`MediaDevices`、WebRTC | 共享轨道与编解码概念，集中写避免互相引用打结 |
| 第五批 | 无障碍、资源加载调度、LNA、浏览器内建 AI | 2026-12 新增的地图条目，等主线专题就位后再展开 |

## 已知待办

- **全景图与分类脱节**：`docs/parts/map/WebAPIS.png` 与 `docs/parts/map/全景图chart配置代码.md` 的 sankey 节点仍是旧的「平台基础 … 服务端与系统底层 ＋ 浏览器内建 AI」结构，未反映合并后的「基础与数据模型」、拆分出的「密码学与身份」，以及 WebRTC / 动画 / 语音 / 推送 / 隐私 / 应用化的新归属。需要按 13 组重绘图，或在概览注明以正文为准。
- **`全景图chart配置代码.md` 已从发布产物排除**：`docs/.vitepress/config.mts` 的 `srcExclude` 已忽略该文件，它不再构建成页面（站内原本无人链接）。文件仍保留在仓库里作为绘图配置记录。
- **`docs/parts/map/README.md` 的参考资料链接指向域名根**（`https://mozilla.org`、`https://whatwg.org`），应改为具体规范页面。
- **重复图片**：`docs/images/DOM/*` 与 `docs/images/web-api/*` 存在同名同字节数的两份文件。
- **仓库根混有调试杂物**：`index.html`（一个 `::first-line` 的 CSS demo）、`test.js`、`test1.js`，按惯例应搬进 `archive/`。
- **两条发布链路并存**：`deploy.sh` 推 GitHub `gh-pages`，实际线上走「构建产物拷进主站 `public/web-apis/` 随 Cloudflare Pages 发布」。

# Streams 流式处理（T2 草稿）

<!-- 草稿：按 spec/T2模板.md 套写，**未进 docs/，未发布**。体量目标 8–30KB；本节内容服务于"讲机制"，代码只在说明机制处出现，不做 API 调用教程。定稿时删除本注释与本行。 -->

Streams 是浏览器为"分块到达或分块产出的数据"提供的一套统一接口。它要解决的根本问题是：当数据无法（或不划算）一次性放进内存、且生产和消费的速度不一定匹配时，如何既能边到边处理，又能在下游处理不过来时**让上游知道该慢下来**。`Response.body`、`request.body`、`TextDecoderStream`、`CompressionStream`、`ReadableStream.from()` 都建立在这套机制上，因此它是 Fetch、Service Worker、WebCodecs 等多条主线的共同底座。

> **类比**：Streams 像一段**带背压的传送带 / 水管**——不是把整桶数据一次倒进来，而是一段一段流过去，下游堵了会反过来让上游减速。注意它并不等于真正的水管：每个"chunk" 有明确边界和大小语义，且读写两端各自是对象、要手动接锁与释放。

## 一、能力地图（T1 地基）

| 领域 | 接口与成员 |
| --- | --- |
| 可读端 | `ReadableStream`、`ReadableStreamDefaultReader`、`ReadableStreamBYOBReader`、`ReadableStreamDefaultController` |
| 可写端 | `WritableStream`、`WritableStreamDefaultWriter`、`WritableStreamDefaultController` |
| 变换 | `TransformStream`、`TransformStreamDefaultController` |
| 排队策略 | `CountQueuingStrategy`、`ByteLengthQueuingStrategy` |
| 组合 | `pipeThrough()`、`pipeTo()`、`tee()`、`ReadableStream.from()` |
| 现成 Transform | `TextEncoderStream`、`TextDecoderStream`、`CompressionStream` / `DecompressionStream` |

- **宿主作用域**：`Window` 与 Dedicated / Shared / Service Worker 均可用；服务端运行时（Node 18+ 全局、Deno、Bun、workerd）已原生实现，属 WinterTC 对齐的跨端能力。
- **异步与取消**：读为异步 `read()` 或 `for await`；`cancel()` / `abort()` 向对端发信号并走 AbortSignal。
- **安全与权限边界**：无独立权限；但 `ReadableStream` 一旦被 `Response` 携带跨源读取时受 CORS 约束，字节流是否可读取决于响应体本身的可访问性。
- **生命周期与释放**：reader 用完必须 `releaseLock()`；流终止后底层 `start()`/`write()` 持有的外部资源（文件句柄、Socket、定时器）需在 `cancel()` / `abort()` 回调里释放。

## 二、心智模型：双端 + 队列 + 背压

一个流不是"一串数据"，而是**生产者（source）与消费者（sink）之间的一段带缓冲的管道**，理解 Streams 的关键是抓住三件事：

1. **pull（拉）而非 push（推）的读端**。可读端不会主动把数据塞给你；是消费者调用 `read()`（或迭代器）"拉"一个 chunk，底层 `pull()` 回调才被触发去补货。这让"消费多快就生产多快"成为默认行为。
2. **中间的队列与 `highWaterMark`**。源与消费者之间有一个内部队列。`highWaterMark`（配合 `size` 函数，默认按 chunk 个数计）就是队列的"满水位"。
3. **背压（backpressure）**。当队列到达或超过水位、且下游写入未完成时，`writer.desiredSize` 变负、`write()` 返回的 Promise 暂缓 resolve——这就是"下游喊停"的信号，回传给上游去减速或暂停生产。写端用 `WritableStream` 的 `backpressure` 算法把这种"能不能继续写"表达出来。

> 一句话模型：**读端按需 pull、写端按水位 backpressure，队列是两者之间唯一的耦合面。** 只要不把数据一次性 buffer 进数组，这条管道就天然支持无界数据。

## 三、关键机制逐段拆解

### 1. `pipeThrough` vs 手写 reader 循环
`source.pipeThrough(transformA).pipeThrough(transformB).pipeTo(sink)` 声明的是**拓扑**：连接关系、错误传播、默认关闭策略都由 `pipeTo` 统一处理，且全程保留背压。手写 `while(true){ read(); write(); }` 容易在 `releaseLock`、错误分支、写未完成就继续读这三处丢背压或泄漏。选前者，除非你需要在两个流之间做条件分叉（那时用 `tee()` 或自定义 sink）。

```js
// 说明：pipeThrough/pipeTo 让背压贯穿整条链，不需要自己控制读取节奏
response.body
  .pipeThrough(new DecompressionStream('gzip'))
  .pipeThrough(new TextDecoderStream())
  .pipeTo(writable);
```

### 2. `pipeTo` 的关闭传播（最易踩）
`pipeTo` 默认 `preventClose:false`：源读完后**会关闭目标**；`preventAbort` / `preventCancel` 决定是否把错误与取消信号往另一端传播。想把两条 pipe 汇入同一个流、或想在源结束后保留目标继续写，必须显式设 `preventClose: true`，否则会看到"目标已释放的锁/写入报错"。

### 3. reader 与锁：用完必须 `releaseLock()`
`getReader()` 会锁住流。持有 reader 期间，流不能被 `tee` / 再 `getReader`。异常路径下若既不 `cancel` 也不 `releaseLock`，锁一直占着，且 `read()` 循环里未处理的 `done` 会让 Promise 悬空。`try/finally` 里 `releaseLock()` 是默认写法。

### 4. 字节流与 BYOB（Read/Byte 模式）
当底层是**字节**（网络、压缩）时，源用 `type: 'bytes'` 的 ReadableStream，消费者用 `getReader({ mode: 'byob' })` 提供一个 `ArrayBufferView` 让源**就地写入**（`view`），避免"新建一个 Uint8Array 再拷贝"的分配。`TextDecoderStream({})`、`CompressionStream` 的内部就是字节源。这是性能敏感的下载/解码路径上的核心机制。

### 5. `tee()` 的复制语义与代价
`tee()` 把一个可读流分成两个分支，**两个分支必须消费速率相当**：任一分支落后时，已读但未在该分支消费的 chunk 会被缓冲起来，等于把"无界流"重新变成"无界内存"。需要"读一次、两处用"时优先评估能否共用一个 sink 或落盘，而不是默认 `tee()`。

## 四、决策与选型

| 场景 | 选择 | 理由 |
| --- | --- | --- |
| 顺序转换一条数据管道 | `pipeThrough` 链 | 保背压、错误传播与关闭统一由 pipeTo 处理 |
| 逐块处理 + 需要分支/合并 | 自定义 `TransformStream` | 在 `transform()` 里持有状态，天然参与背压 |
| 只是把整个响应读成文本/JSON | `res.text()` / `res.json()` | 数据可一次性入内存时不必动流 |
| 需要就地写入避免拷贝（下载、解码） | BYOB 字节流 `mode:'byob'` | 复用同一 `ArrayBufferView`，减分配 |
| 一个源喂多个消费者 | `tee()` / 落盘后多处读 | `tee` 会缓冲落后分支，慎用于速率悬殊场景 |

## 五、常见陷阱与排错

- **把流当数组一次性攒**：`const arr=[]; while(!done){arr.push(value)}` —— 失去背压意义，等于退化成 `arrayBuffer()`。真需要聚合应评估是否根本不该用流。
- **忘记 `releaseLock` / `cancel`**：分支、报错、提前 return 时漏掉，锁与上游资源悬挂 → 内存与句柄泄漏。
- **`pipeTo` 后目标"已关闭"再写**：默认关闭传播，需 `preventClose:true`。
- **错误只在一端 catch**：`pipeTo` 会捕获源错误，但要向另一端传播错误得靠不阻止 cancel/abort；否则一个分支出错整条静默停住。
- **`desiredSize` 误用**：它是"还希望接收多少（可为负）"的背压指示，不是"还剩多少"。`start()` 的立即产出应看它、而不是写死批量大小。
- **同步 `push` 逻辑硬塞进异步流**：在 `pull()` 里做阻塞计算会把背压优势抵消，重计算应挪到 Worker / Worklet。

## 六、性能与资源

- `highWaterMark` 调优：太小 → 频繁 `pull`/调度开销；太大 → 缓冲占内存、背压迟钝。字节流配 `ByteLengthQueuingStrategy`、按个数配 `CountQueuingStrategy`。
- 零拷贝路径：BYOB + `Transferable`（跨 Worker 传 `ArrayBuffer` 时 transfer 而非 structuredClone）。
- 生命周期收尾：确保 `cancel()`/`abort()` 回调释放底层资源（`close()` 文件、`clearInterval`、`socket.close()`），否则流终止不等于资源回收。
- 可观测：结合 `performance` 与首块到达时间（TTFB→首个 chunk）度量是否真正做到"边到边处理"。

## 延伸阅读

- 规范：WHATWG Streams Standard。
- MDN：`ReadableStream` / `WritableStream` / `TransformStream` / `pipeTo` / BYOB reader。
- 站内相关：Fetch（消费 `Response.body`）、Service Worker（`cache.put` 对 `ReadableStream` body 的限制，见规范"不可读流"处理）、WebCodecs（`EncodedVideoChunk` 的拷贝与 detached buffer）。

---

<!-- 自检（定稿删除）：
- [ ] T1 七段已在"能力地图"覆盖；机制/决策/陷阱/性能四块为 T2 增量
- [ ] 代码仅在讲机制处出现，无"先这样调用"的教学段
- [ ] 无编辑部口吻；与 Fetch / SW / WebCodecs 交叉处只引用不重复展开
- [ ] 升 T2 理由（Streams 是多主线底座）已成立
-->

---
tier: T2
---

# Streams

`Response.body`、`request.body`、`CompressionStream`、`TextDecoderStream`、`ReadableStream.from()`——这些 API 背后是同一套机制。Streams 是浏览器（及多数服务端运行时）为"分块到达或分块产出的数据"提供的统一接口，解决一个很具体的问题：当数据太大、不适合一次性塞进内存，且"生产"和"消费"的速度不一定匹配时，怎么**边到边处理**，并且**下游忙不过来时让上游知道该慢下来**。正因为 Fetch、Service Worker、WebCodecs 等多条主线都依赖它，它值得单开一篇讲机制。

> **类比**：Streams 像一段**带背压的传送带**——不把整桶数据一次倒进来，而是一段一段往前送，下游堵住了会反过来让上游减速。注意它并不完全等于传送带：每个 chunk 有明确边界和大小语义，读端、写端各自是对象，锁要自己接、自己放。

## 一、能力地图

| 领域 | 接口与成员 |
| --- | --- |
| 可读端 | `ReadableStream`、`ReadableStreamDefaultReader`、`ReadableStreamBYOBReader`、`ReadableStreamDefaultController` |
| 可写端 | `WritableStream`、`WritableStreamDefaultWriter`、`WritableStreamDefaultController` |
| 变换 | `TransformStream`、`TransformStreamDefaultController` |
| 排队策略 | `CountQueuingStrategy`、`ByteLengthQueuingStrategy` |
| 组合 | `pipeThrough()`、`pipeTo()`、`tee()`、`ReadableStream.from()` |
| 现成 Transform | `TextEncoderStream`、`TextDecoderStream`、`CompressionStream` / `DecompressionStream` |

- **宿主作用域**：Window 与 Dedicated / Shared / Service Worker 均可用；Node 18+ 提供全局，Deno / Bun / workerd 原生实现，属 WinterTC 对齐的跨端能力。
- **异步与取消**：读为异步 `read()` 或 `for await`；`cancel()` / `abort()` 向对端发信号，可走 `AbortSignal`。
- **安全与策略边界**：无独立权限；但 `ReadableStream` 被 `Response` 携带跨源读取时受 CORS 约束，能否读取决于响应体本身的可访问性。
- **生命周期与释放**：reader 用完必须 `releaseLock()`；流终止后，底层 `start()` / `write()` 持有的外部资源（文件句柄、Socket、定时器）要在 `cancel()` / `abort()` 回调里释放。

## 二、心智模型：双端 + 队列 + 背压

一个流不是"一串数据"，而是**生产者（source）与消费者（sink）之间一段带缓冲的管道**。抓三件事：

1. **读端是"拉"不是"推"**。可读端不会主动把数据塞给你；是消费者调用 `read()`（或异步迭代）"拉"一个 chunk，底层的 `pull()` 回调才被触发去补货。于是"消费多快就生产多快"成了默认行为。
2. **中间有个队列和一个"满水位"**。源与消费者之间是内部队列，`highWaterMark`（配合 `size` 函数，默认按 chunk 个数计）就是队列的水位线。
3. **水位满了，背压就往回传**。当队列到或超水位、且下游写入还没完成时，`writer.desiredSize` 变负、`write()` 的 Promise 暂缓 resolve——这就是"下游喊停"，回传给上游去减速或暂停生产。

一句话模型：**读端按需 pull、写端按水位 backpressure，队列是两者之间唯一的耦合面。** 只要不把数据一次性 buffer 成数组，这条管道就天然支持无界数据。

## 三、关键机制逐段拆解

### 1. `pipeThrough` 优于手写 reader 循环
`source.pipeThrough(a).pipeThrough(b).pipeTo(sink)` 声明的是**拓扑**：连接关系、错误传播、默认关闭策略都由 `pipeTo` 统一处理，且全程保留背压。手写 `while(true){ read(); write(); }` 很容易在"没 `releaseLock`、错误分支、写还没完成就继续读"这三处丢背压或泄漏。除非要在流之间做条件分叉（那时用 `tee()` 或自定义 sink），否则选前者。

```js
// 机制：pipeThrough/pipeTo 让背压贯穿整条链，不需要自己控制读取节奏
response.body
  .pipeThrough(new DecompressionStream('gzip'))
  .pipeThrough(new TextDecoderStream())
  .pipeTo(writable);
```

### 2. `pipeTo` 的关闭传播（最易踩）
`pipeTo` 默认 `preventClose: false`：源读完后**会顺手关闭目标**。要把两条 pipe 汇入同一个流、或在源结束后保留目标继续写，必须显式设 `preventClose: true`，否则会撞上"目标已关闭 / 锁已释放"的报错。`preventAbort` / `preventCancel` 同理决定错误与取消信号是否往另一端传播。

### 3. reader 会加锁，用完必须释放
`getReader()` 会锁住流，持锁期间不能再 `tee` 或再取 reader。异常路径下若既不 `cancel()` 也不 `releaseLock()`，锁就一直占着。`try / finally` 里 `releaseLock()` 是默认写法。

### 4. 字节流与 BYOB
底层是**字节**（网络、压缩）时，源用 `type: 'bytes'` 的 ReadableStream，消费者用 `getReader({ mode: 'byob' })` 递一个 `ArrayBufferView` 让源**就地写入**，避免"新建数组再拷贝"的分配。`TextDecoderStream`、`CompressionStream` 内部就是字节源。这是性能敏感的下载 / 解码路径上的核心手段。

### 5. `tee()` 的复制代价
`tee()` 把一个可读流分成两支，但**两支必须消费速率相当**：一支落后时，已读却未被它消费的 chunk 会被缓冲，等于把"无界流"又变回"无界内存"。需要"读一次、两处用"时，先评估能否共用一个 sink 或落盘，别无脑 `tee()`。

## 四、决策与选型

| 场景 | 选择 | 理由 |
| --- | --- | --- |
| 顺序转换一条数据管道 | `pipeThrough` 链 | 保背压，错误与关闭统一交给 `pipeTo` |
| 逐块处理且要携带状态 / 分支 | 自定义 `TransformStream` | 在 `transform()` 里持状态，天然参与背压 |
| 只想把整个响应读成文本 / JSON | `res.text()` / `res.json()` | 数据能一次性入内存时不必动流 |
| 就地写入、避免拷贝（下载、解码） | BYOB 字节流 `mode:'byob'` | 复用同一个 `ArrayBufferView`，减少分配 |
| 一个源喂多个消费者 | `tee()` 或落盘后多处读 | `tee` 会缓冲落后分支，速率悬殊时慎用 |

## 五、常见陷阱与排错

- **把流当数组一次性攒**：`while(!done) arr.push(value)` 会让它失去背压意义、退化成 `arrayBuffer()`；真需要聚合，先质疑"是不是压根不该用流"。
- **忘了 `releaseLock` / `cancel`**：分支、报错、提前 return 时漏掉，锁和上游资源悬挂，导致内存与句柄泄漏。
- **`pipeTo` 之后目标"已关闭"再写**：默认关闭传播所致，设 `preventClose: true`。
- **只在一端 catch 错误**：`pipeTo` 能捕获源错误，但要把错误传到另一端得靠不阻止 cancel/abort，否则一支出错整条静默停摆。
- **误读 `desiredSize`**：它是"还希望接收多少（可为负）"的背压指示，不是"还剩多少"。
- **在 `pull()` 里做阻塞计算**：会把背压优势抵消，重计算应挪到 Worker / Worklet。

## 六、性能与资源

- **`highWaterMark` 调优**：太小 → 频繁 `pull`、调度开销大；太大 → 缓冲吃内存、背压迟钝。字节流配 `ByteLengthQueuingStrategy`，按个数配 `CountQueuingStrategy`。
- **零拷贝路径**：BYOB 配合 transferable——跨 Worker 传 `ArrayBuffer` 时转移而非 `structuredClone`（见[字节与内存](/parts/fundamentals/memory)）。
- **生命周期收尾**：在 `cancel()` / `abort()` 回调里释放底层资源（关文件、`clearInterval`、`socket.close()`），流终止 ≠ 资源自动回收。
- **可观测**：结合 Performance 与"首块到达时间"验证是否真的做到了边到边处理，而非伪流式。

## 延伸阅读

- 规范：WHATWG Streams Standard。
- MDN：`ReadableStream` / `WritableStream` / `TransformStream` / `pipeTo` / BYOB reader。
- 站内相关：[字节与内存](/parts/fundamentals/memory)（buffer 与 transferable）、[文本与编码](/parts/fundamentals/encoding)（TextEncoder/DecoderStream）、[事件模型](/parts/fundamentals/event)（读端按需 pull 与事件驱动的对比）。

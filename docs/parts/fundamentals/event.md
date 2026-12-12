---
tier: T2
---

# 事件模型（EventTarget 与 DOM Events）

你在页面上点了按钮、滚动页面、图片加载完成、或一段数据下载到了——程序怎么知道这些时刻已经发生，并作出响应？靠的就是**事件**。做法是：事先向浏览器登记“我关注某种动作，它一发生就通知我”，这个动作就是一次事件，被登记的通知函数叫**事件监听器**。本文讲这套“先登记、等发生、被通知”的机制，以及它在不同环境下怎么用、容易踩哪些坑。

从机制上说，事件模型是宿主（浏览器或服务端运行时）提供的一种**异步通知机制**：一个可被订阅的对象（`EventTarget`）登记若干回调，当某个值得关注的时刻到来时，宿主就构造一个事件对象、依次调用匹配上的回调。它是许多 API 的共同底座——DOM 的点击与键盘、`fetch`/XHR 的进度、Worker 里的 `MessageEvent`、`EventSource`、`AbortController` 的取消，本质上都是同一套“注册—派发”。浏览器只是在 DOM 节点上额外加了一条“沿节点树传播”的规则，于是有了捕获和冒泡。

> **类比**：把一次事件想成**在一栋楼里逐层传话**。浏览器把消息从顶层往下逐层喊到那个要处理的节点，再原路逐层喊回——往下走是“捕获”，到达该节点是“目标”，往回喊是“冒泡”，每一层都能拦下它或应答它。但有两点和传话不同：消息一旦发出，会按固定顺序依次经过沿途所有登记过的监听器；而且“停止继续传播”（`stopPropagation`）与“取消默认行为”（`preventDefault`，例如阻止链接跳转）是两件互不相干的事。

## 一、能力地图

| 领域 | 接口与方法 |
| --- | --- |
| 通用可订阅对象 | `EventTarget`、`addEventListener()`、`removeEventListener()`、`dispatchEvent()` |
| 事件对象基类 | `Event`、`CustomEvent`（带 `detail`）、事件构造器 |
| DOM 事件类型 | `UIEvent`、`MouseEvent`、`KeyboardEvent`、`FocusEvent`、`InputEvent`、`TouchEvent`、`WheelEvent`、`CompositionEvent`、`MessageEvent` |
| 传播控制 | 捕获 / 目标 / 冒泡三阶段、`eventPhase`、`target`、`currentTarget`、`bubbles` |
| 行为控制 | `preventDefault()`、`stopPropagation()`、`stopImmediatePropagation()`、`cancelable`、`defaultPrevented` |
| 监听选项 | `capture`、`once`、`passive`、`signal`（配 `AbortController`/`AbortSignal`） |
| 兼容写法 | `GlobalEventHandlers`（`onclick` 这类 `on*` 属性、行内 `on...=`） |

> 完整接口与逐个方法的用法见 [MDN EventTarget](https://developer.mozilla.org/zh-CN/docs/Web/API/EventTarget)。事件类型都继承自 `Event → UIEvent → MouseEvent / KeyboardEvent / …`，细节以 MDN / BCD 为准。下面回答的是 MDN 之外的判断——在哪能用、怎么用、边界在哪。

- **宿主作用域**（本站独家维度）：`EventTarget` 与 `Event` 是跨环境通用的基类——`Window`、各类 Worker（Dedicated / Shared / Service Worker）、`AudioWorklet` 全局，以及 Node / Deno / Bun / workerd 里的 `fetch`、`WebSocket`、`AbortSignal` 都实现了它。但“捕获 → 目标 → 冒泡”三阶段**只在 DOM 节点树上成立**。`WebSocket`、`Worker`、`XMLHttpRequest` 这类对象自身派发的事件没有祖先链，既不向 `document` 冒泡，也无捕获阶段可言。判断一个事件能否传播，依据是它的目标是否为 DOM 节点，而非接口名称。
- **异步与取消**：事件是“会发生多次”的异步回调，采用通知模型而非 Promise。只关心一次时用 `addEventListener(..., { once: true })`，或将其包装成 Promise。移除监听用 `removeEventListener`，但它有较严的前提（见下文）；更省心的方式是把 `AbortController` 的 `signal` 传给 `addEventListener`，一次性解绑一整组。
- **安全与前提**：多数事件没有 HTTPS、权限之类的门槛。但 `click`、`keydown` 这类“用户真实操作”事件是例外——浏览器把它们视为**用户激活**，许多受限操作（打开弹窗、写入剪贴板）只有在回应用户手势时才被放行。跨源 `postMessage` 送来的 `MessageEvent` 必须校验 `origin`，不可直接采信。
- **生命周期与释放**：监听器会强引用所绑对象及其回调闭包，`addEventListener` 后不配对的 `removeEventListener`，会阻止对象回收、还可能重复触发。这是事件最主要的内存泄漏来源。

## 二、心智模型与底层机制

沿用“整栋楼传话”这个画面，抓住四条，后文边界都能由它推出：

1. **`EventTarget` 是“可被订阅”的最小契约**，与是否为 DOM 无关。任何实现它的对象都能 `addEventListener` / `dispatchEvent`；DOM Events 只是在节点上额外接上了“传播路径”。
2. **传播是对节点树做一次深度优先遍历**：先从最外层向内**捕获**，命中**目标**，再由内向外**冒泡**。整个过程**同步**完成，所以任一时刻只有一个节点是 `currentTarget`。
3. **事件对象是一次性的信使**：每次派发，浏览器给它一个 `Event`，载明 `target`（最初的来源）、`currentTarget`（当前传到的节点）、`eventPhase`（处于哪个阶段），同步递给每个匹配到的监听器。派发结束后，这些状态便不再可靠。
4. **“取消默认行为”与“截断传播”是两条独立的线**：`preventDefault()` 管前者，`stopPropagation()` 管后者，`stopImmediatePropagation()` 还会额外移除**同一节点上排在其后的**监听器。三者各管一段，常被误用。

![事件流三阶段：捕获、到达目标、冒泡](../../images/web-api/event-flow.png)

## 三、关键机制逐段拆解

### 捕获阶段为何能“抢先一步”
把监听器注册在外层节点、并带上 `{ capture: true }`，事件在“向内传播”的途中就会触发，早于目标自身。若想在事件到达真正来源前拦截、记录或改写，就用它。它只在有祖先链的 DOM 节点上有意义，非 DOM 的 `EventTarget` 没有捕获阶段。

### `target` 与 `currentTarget` 的差别（委托的根基）
`currentTarget`（用普通函数注册时的 `this`）是**注册监听的那个节点**，`target` 是**事件真正的来源节点**。事件委托正建立在这对差异上：外层只绑一个处理器，处理时再读 `target`，判断究竟点中了哪个子项。

```js
// 机制：一个外层监听器处理大量子项，靠 event.target 定位真正被点击的元素
list.addEventListener('click', (e) => {
  const item = e.target.closest('li');   // target 是真正被点击的元素
  if (item && list.contains(item)) handle(item);
});
```

**一个边界**：委托依赖冒泡。`focus`、`scroll` 这类**不冒泡**的事件不能这样写——改用会冒泡的 `focusin`，或把监听注册在捕获阶段。

### 监听器为什么移不掉
`removeEventListener` 的条件很严：`type` + 回调**同一引用** + `capture` 三者完全一致才生效。传入新的匿名函数、或绑定与解绑时 `capture` 没对上，都会静默失败、监听器残留。因此更稳妥的是用 `signal` 统一解绑：

```js
// 机制：用 AbortController 一次性解绑一组监听器，避免逐个 remove 时签名对不上
const ac = new AbortController();
btn.addEventListener('click', onGo, { signal: ac.signal });
input.addEventListener('keydown', onKey, { signal: ac.signal });
// 组件卸载 / 这块逻辑结束时：
ac.abort();   // 上面所有带 signal 的监听器一起失效
```

需要注意 `signal` 是**一次性**的：`abort()` 之后它便失效、无法复原，要再管理一组就得新建 `AbortController`。

### `passive` 与 `once`：把意图交给调度
`{ once: true }` 表示触发一次后自动解绑。`{ passive: true }` 则是对浏览器的一项承诺——回调里不会调用 `preventDefault()`，于是 `wheel`、`touchstart` 这类高频事件无需等待回调即可先行响应滚动，页面更流畅。相应地，在标了 `passive` 的监听器里调用 `preventDefault()` 不会生效，并会产生一条告警。

## 四、决策与选型

| 你要做的事 | 选哪个 | 理由 |
| --- | --- | --- |
| 同类型挂多个处理器、需要捕获、需要可移除 | `addEventListener` | `on*` 属性每类只能挂一个，且不含捕获选项 |
| 大量同类子元素（长列表、表格） | 在外层做**事件委托** | 少绑监听器，动态增删的子项也不必逐个管理 |
| 组件卸载、一块逻辑要整体清理 | `AbortController` + `signal` | 一次 `abort()` 统一解绑，无需担心逐个移除时的签名问题 |
| 只响应第一次 | `{ once: true }` | 触发完自动解绑，无需手动清理 |
| 滚动 / 触摸不够流畅 | `{ passive: true }` | 不阻塞浏览器先行响应滚动 |
| 只等一个“完成”结果 | 包装成 Promise | 不必为一个结果长期挂着监听器 |

## 五、常见陷阱与排错

- **匿名监听器无法移除**：`addEventListener('resize', () => {...})` 这种写法拿不到同一个引用去 `remove`，监听器会一直留着。改用具名函数，或用 `signal` 统一管理。
- **箭头函数里 `this` 不是 `currentTarget`**：箭头函数没有自己的 `this`，它指向外层作用域而非注册节点。需要当前节点时直接读 `e.currentTarget`，不要依赖 `this`。
- **派发结束后再读事件对象**：`setTimeout(() => console.log(e.target))` 往往拿到已变化或被复用的引用——派发完成后 `currentTarget` 会被重置为 `null`。需要的值应在处理当时**同步取出**，必要时 `structuredClone` 一份再保留。
- **`stopPropagation` 打断委托**：子元素处理器里调用 `stopPropagation()`，外层委托逻辑就再也收不到该事件，表现为“父级监听莫名失效”。
- **`preventDefault` 在 `passive` 下无效**：若确要阻止默认行为，就不要给该监听器标 `passive`。
- **并非所有事件都会传播**：非 DOM 的 `EventTarget` 没有传播；事件也不会自动从一个 iframe 传到父文档，那种情况需要 `postMessage`。

## 六、性能与资源

- **委托优于逐个绑定**：监听器数量从 O(子节点) 降到 O(1)，长列表尤其明显。
- **高频事件做节流**：`scroll`、`resize`、`mousemove` 这类，用 `requestAnimationFrame` 合帧或限频，或改用 `IntersectionObserver` / `ResizeObserver`，让浏览器择机回调。
- **及时解绑**：挂在 `window` / `document` 这类长生命周期对象上的监听器，若闭包持有了大量数据，最容易泄漏；把 `signal` 与作用域生命周期绑定统一回收，最为稳妥。

## 延伸阅读

- 规范：DOM Standard（WHATWG）“Events” 章节——`EventTarget`、事件流、传播与默认动作的算法定义。
- MDN：`EventTarget`、`addEventListener`（`options` 中的 `capture` / `once` / `passive` / `signal`）、`Event`、`CustomEvent`。
- 站内相关：[执行环境与事件循环](/parts/fundamentals/)、[DOM 节点与查询](/parts/document/DOM)（事件传播依托的节点树）、[XMLHttpRequest](/parts/getData/XHR)（进度事件基于 `EventTarget`）、[并发、后台与推送](/parts/workers/)（`MessageEvent`）。

---
tier: T1
---

# Web API 怎么演进

从 1998 年的 DOM Level 1 到今天，Web API 的数量翻了几番，但在控制台打印原型链就会发现：`EventTarget → Node → Element → HTMLElement` 这条主干**二十多年几乎没动过**，新能力几乎都加在末端或某个已有接口上。这不是巧合——Web 平台有条最高纪律：**不能破坏已经上线的网页**。浏览器没法逼用户升级，删掉或改名一个 `Node.appendChild` 会让海量存量页面当场崩，所以演进只能做加法。理解这条规律，读任何 API 文档时都能更快判断"这个方法该在哪找、为什么像凭空出现"。

**读 API 时，它帮你判断这些：**

- 判断一个方法**到底属于哪一层**：`querySelector` 在 `Element` 上，`appendChild` 在 `Node` 上，为什么。
- 解释某能力**为什么 TextTrack、Geolocation 都挂到 navigator**——是往全局对象上"贴"出来的。
- 决定**特性检测**该测哪一句，而不是猜浏览器版本。

## 主要扩展方式

Web API 长大，靠的是下面几条，而**不是**把继承链拉长：

| 方式 | IDL 怎么写 | 例子 | 对原型链的影响 |
| --- | --- | --- | --- |
| 加子类 / 新接口 | `interface HTMLDialogElement : HTMLElement` | 新元素、`AudioWorkletNode : AudioNode` | 链末端**多一节**，主干不动 |
| 往老接口**原地加成员** | 直接在 `Element` 里补方法 | `Element.matches`（~2013）、`Element.closest`（~2015）后加进这个古老接口 | **不加层**，老接口成员变多 |
| `partial interface` 分片扩展 | `partial interface Navigator { readonly attribute Geolocation geolocation; }` | 各规范往 `Navigator`、`Window` 上追加属性 | 不新增层，**跨规范拼回同一接口** |
| `interface mixin` + `includes` | `interface mixin ParentNode { … };` `Element includes ParentNode;` | `querySelector` / `children` 同时进 `Document`、`Element`、`DocumentFragment` | **不在链上**——成员被摊平到宿主接口原型 |
| 挂到全局对象 | `Window` / `WorkerGlobalScope` 上的成员 | `fetch`、`crypto`、`structuredClone`、`navigator` | 全局作用域，与继承链无关 |

`querySelector` 就是典型例子：它不是 `Element` 自己新造的一层，而是 **`ParentNode` mixin** 被 `Element`/`Document`/`DocumentFragment` `includes` 进来——所以它出现在 `Element.prototype` 上，`Node.prototype` 却没有，`appendChild`（`Node` 自有）反过来又人人都有。

## 怎么查"某方法到底加在哪一层"

接口对象链镜像 IDL 的 `:` 继承，方法则挂在 `.prototype` 上：

- `Object.getPrototypeOf(HTMLVideoElement)` === `HTMLMediaElement`（构造器链）
- `HTMLVideoElement.prototype → HTMLMediaElement.prototype → HTMLElement.prototype → …`（带方法的链）

**关键坑**：mixin 摊平后**不会在链上单独成一层**。`querySelector` 会直接出现在 `Element.prototype` 的自有属性里，看不到"ParentNode"这层——所以**链的层数 ≠ 能力来源的数量**。逐层列出自有成员就能看清：

```js
function protoChain(Ctor) {
  let o = Ctor.prototype;
  while (o && o !== Object.prototype) {
    const own = Object.getOwnPropertyNames(o).filter(k => k !== 'constructor');
    console.log(`%c${o.constructor.name}`, 'font-weight:bold', own.join(', '));
    o = Object.getPrototypeOf(o);
  }
}
protoChain(HTMLVideoElement);
// 输出会显示：querySelector 落在 Element 层、play() 落在 HTMLMediaElement 层……
```

要查单个接口，日常用 **MDN 接口页的「继承」侧栏与「Web IDL」段**就够了；要看规范的权威定义，直接读对应 WHATWG / W3C 章节里的 IDL 块。想一次性看清全站所有接口关系，用 `@webref/idl`（w3c/webref 项目）配合 `webidl2.js` 解析每个 `interface X : Y`，即可程序化重建整棵继承树。

## 用法要点与边界

- **用特性检测，不要用 UA 嗅探**：`"fetch" in window`、`"scrollTo" in el`、`el.canPlayType?.(...)`；靠版本号猜支持是反面教材。
- **deprecate ≠ removed**：很多 API 标了"废弃"却仍长年运行；真删除要经年累月弃用后才做（如 `window.showModalDialog` 直到 2022 年才从 Chromium 移除），而 `document.all` 因被太多老站依赖，**至今删不掉**——这正是"不能破坏存量网页"的极端体现。所以规律是"几乎不减"而非"绝对不减"。
- **别用 `instanceof` 当能力判据**：跨 realm/iframe 的对象 `instanceof` 会失败，且 mixin 成员不体现为类型——判能力用 `in` / 方法存在性。
- **新增多是"加"，语义变更靠"新入口"**：不改老函数行为，而是给新选项或新 API（如 `addEventListener` 加 `passive` / `signal` 选项，而非改默认）。

## 怎么学：API 只会越来越多

Web API 只增不减，全部记住不现实；在 AI 能随手回忆签名的今天，"背 API"的价值在下降，更值得投入的是**判断与组合**。分三层对待：

| 层次 | 要不要记 | 怎么对待 |
| --- | --- | --- |
| **能力地图**——有哪些域、各解决什么、边界在哪 | 值得，且不随数量膨胀而变 | 建一张会更新的导航（本页与各组概览即为导航层） |
| **横切机制**——安全上下文 / 权限、异步与取消、资源生命周期、数据传递、事件模型 | 最值得，一遍顶多遍 | 吃透后任何新 API 都能快速归位 |
| **单个 API 的方法签名** | 不必记 | 交给检索：MDN、BCD / caniuse、规范 IDL、[API 总索引](/parts/map/api-index) |

AI 改变的是分工，不是"要不要学"：

- AI 擅长第 3 层（回忆签名、写样板、出初稿），但可能给出**看似合理、实则不存在 / 已废弃 / 目标环境不支持**的接口。
- 人类价值上移到三件 AI 替不了的：**问对问题**（先得知道有这类能力）、**验证答案**（越自信越要拿 MDN / BCD / 规范核对）、**架构组合**（拼成合理、可维护、安全的方案）。三者都依赖前两层的地图感与机制直觉。

实操要点：

- **按问题学，不按 API 名学**：平时维持广度意识（知道有这东西、在哪查），遇到需求再深挖那一个。
- 学新接口时套一遍[站点总览](/parts/map/)「7 个核心问题」清单；跑十几个后会发现它们高度同构，往后越快。
- 检索分工：签名看 MDN，支持度看 BCD / caniuse，行为看规范原文，"该读哪篇"看 API 总索引。
- 用出处判断稳定性：`WHATWG` / `W3C` 较稳，`WICG` / 厂商（带 `webkit-`、experimental 前缀）大概率仍在变——据此决定是否上生产。

> 一句话：不必把 API 装进脑子，而要有一张会更新的地图、一套横切机制的直觉、和查证的习惯——AI 让"记"贬值，让"判断与组合"更值钱。

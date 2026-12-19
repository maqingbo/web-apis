---
tier: T1
---

# DOM

在 DOM 统一之前，各家浏览器用私有模型操作页面（IE 的 `document.all`、Netscape 的 `document.layers`），同一句代码换个浏览器就崩。**DOM（Document Object Model）**把文档抽象成一棵**与语言无关的节点树**——每个元素、文本、注释都是节点，用一套 `Node` / `Element` / `Document` 接口统一读写结构与内容；它不仅服务 HTML，也适用 XML/SVG，因此是几乎所有前端界面 API 的地基：HTML 在它之上扩展元素接口，事件模型挂在节点上，渲染引擎读取它。

**版本沿革**——W3C 时代按 Level 演进，后由 WHATWG 合并为单一 **DOM Standard（Living Standard），不再分 Level**（以 `dom.spec.whatwg.org` 为准）。今天不必"选版本"，但版本决定**哪些能力较晚进标准 → 兼容下限**：

| 阶段 | 主要新增 | 对今天的意义 |
| --- | --- | --- |
| Level 1（1998） | 核心节点树：`Node`/`Document`/`Element` | 基础模型，全平台无差异 |
| Level 2 | 事件模型、CSS、遍历（`NodeIterator`/`TreeWalker`）、`Range` | 事件正文之家在[事件模型](/parts/fundamentals/event)，本页不重复 |
| Level 3 | `querySelector`、XPath | 选择器系属较晚，极老环境需注意 |

**今天你通常会在这些地方用到它：**

- **查询与增删改节点**：`querySelector`、`appendChild`、`remove`、`cloneNode`。
- **结构化遍历**：按顺序访问 `TreeWalker` / `NodeIterator`。
- **富文本与选区**：用 `Range` / `Selection` 表示并操作一段内容。
- **监听文档变化**：`MutationObserver` 异步观察子树、属性、文本变动。
- 作为 HTML 元素接口、事件、Shadow DOM 的共同底座。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 节点类型 | `Node`、`Document`、`Element`、`CharacterData`（`Text`/`Comment`）、`DocumentFragment`、`DocumentType`、`ShadowRoot` | 构成文档树的节点种类；`Attr` 在 DOM4 起不再继承 Node，不建议依赖 |
| 树结构 | `parentNode`、`childNodes`、`children`、`firstChild`、`nextSibling`、`contains()` | 表达父子/兄弟/后代关系（先序深度优先） |
| 增删改 | `appendChild()`、`insertBefore()`、`removeChild()`、`replaceChildren()`、`remove()`、`cloneNode()` | 改变树的结构与内容 |
| 查询 | `querySelector()`、`querySelectorAll()`、`getElementById()`、`matches()`、`closest()` | 按选择器/关系定位元素 |
| 遍历 | `NodeIterator`、`TreeWalker`、`NodeFilter` | 按顺序迭代、筛选节点 |
| 选区 | `Range`、`StaticRange`、`Selection` | 表示一段有起终点的文档内容 |
| 变更观察 | `MutationObserver`、`MutationRecord` | 异步观察节点、属性、文本变化 |

> 完整接口见 [MDN DOM API](https://developer.mozilla.org/zh-CN/docs/Web/API/Document_Object_Model)。DOM 的通用节点继承链如下，HTML 在其上扩展出 `HTMLElement` 家族（见 [HTML 元素与语义](/parts/document/html)）：

```text
EventTarget            ← 一切可派发/监听事件的对象都源自它（见事件模型）
  └ Node               ← 节点基类：nodeName/nodeType/树操作
      ├ Document       ← 文档根（HTML 中实例即 document）
      ├ Element        ← 元素（HTML→HTMLElement、SVG→SVGElement）
      ├ CharacterData  ← Text / Comment / CDATASection
      ├ DocumentFragment ← 轻量、不入主树、批量插入
      └ DocumentType   ← <!DOCTYPE …>
```

## 选型边界与兼容性

- 需要**通用节点模型、查询、遍历、选区、变更观察**：就是本页这套 DOM。
- **HTML 标签专有的属性/方法、表单、`<template>`/`<dialog>`** → [HTML 元素与语义](/parts/document/html)。
- **事件捕获/冒泡/委托** → [事件模型](/parts/fundamentals/event)（正文之家不在本页）。
- **Shadow DOM 与自定义元素** → [Web Components](/parts/document/webcomponents)。
- **兼容性**：核心节点树全平台一致；`querySelector`（Level 3 系）、`closest`、`replaceChildren`、`MutationObserver` 等是较晚进入标准的，现代浏览器普遍支持，面向极老环境才需检测或 polyfill。

## 宿主作用域

- **Window**：完整可用。
- **Worker**：**没有 DOM**——Dedicated/Shared/Service Worker 里都不存在 `document`、无法创建或查询节点。要处理 HTML 文本，回主线程，或用 `DOMParser`（仅 Window）。
- **服务端运行时**：原生不提供；Node/Deno 需 `jsdom`、`linkedom`、`happy-dom` 等三方实现。

## 执行模型

先记住一件事：改 DOM 的代码是**同步**的——浏览器执行到那一行就立刻去做，做完才执行下一行。所以 `el.remove()` 之后马上 `document.querySelector`，一定查不到；`appendChild` 一执行，节点就在树上了。**代价**：这类操作跑在"主线程"（页面负责响应点击、滚动、绘制的那条线）上，同步遍历或改动一大棵树会把页面卡住。

唯一的异步在 **`MutationObserver`**：你观察的变化不会每改一下就立刻回调，浏览器先攒着，等到当前这段 JS 全跑完、在"微任务"（紧接当前代码结束后优先执行的一批小任务）里**一次性批量**通知你——所以它是异步，但延迟极低。停止观察用 `observer.disconnect()`；事件怎么中断属另一套，见[事件模型](/parts/fundamentals/event)。

## 资源与释放

要解决的是"页面里的东西会不会越占越多内存"。删掉的节点一般会自动回收——一旦它不在树上、也没有任何 JS 引用，浏览器就把它清掉。**坑在"引用还在"**：你 `remove` 了节点，却把它存在某个变量里、或给它绑的事件监听还没解绑、或某个闭包还抓着它，浏览器就**不敢回收**，形成所谓的"游离节点（detached）"，白占内存。`MutationObserver` 用完必须 `disconnect()`：它还在盯着目标子树，会让观察器和被观察节点都释放不掉。批量插入时先把节点放进 `DocumentFragment`、再整块插进文档，能少掉"每插一个就重算一次样式布局"的浪费。

## 使用前提与边界

- **最大风险是注入**：`innerHTML`、`outerHTML`、`insertAdjacentHTML`、`DOMParser` 解析不可信内容会把其中的脚本/事件属性带进页面 → **XSS**。展示不可信文本一律用 `textContent`；必须插入 HTML 时先净化（sanitization）。
- `document.domain`、跨 frame 访问 `contentWindow`/`contentDocument` 受同源策略约束（见安全模型）。

> 解析字符串 ↔ 文档对象（`DOMParser`、`XMLSerializer`）是 DOM 的附属子项，本页点到为止。

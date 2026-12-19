---
tier: T1
---

# HTML 元素与语义

通用 DOM 只描述"节点树"，不认识 `<input>` 和 `<div>` 有什么区别。HTML 规范（WHATWG）在 DOM 之上做了两件关键拓展：一是**增强 `Document`/`Element`**（加 `body`、`title`、`getElementById`、`dataset` 等便利入口），二是**为几乎每种标签定义专属 `HTML*Element` 接口**（`HTMLInputElement` 有 `value`/`files`，`HTMLDialogElement` 有 `showModal`）。它还规定了标签的语义、解析算法和大量浏览器默认行为——语义正确的元素自带焦点、键盘与无障碍能力，省掉手写 JS。注意 HTML 规范本身是"浏览器 API 总入口"（脚本、定时器、存储、通信都写在里面），本站已把它们拆到各组，本页只讲**元素与界面这一面**。

**今天你通常会在这些地方用到它：**

- **读写元素**：属性、`classList`、`dataset`、`style`、文本内容。
- **表单**：收集字段、`FormData`、浏览器原生校验。
- **原生交互控件**：`<dialog>`、`<details>`、`<template>` 内容分发。
- **语义结构与无障碍**：让标题、列表、控件对辅助技术可理解。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 通用元素 | `HTMLElement`、`dataset`、`classList`/`className`、`style`、`hidden`、`tabIndex`、`focus()`/`blur()`/`click()` | 所有 HTML 元素共有的行为 |
| 文档增强 | `document.body`/`head`/`title`/`forms`/`images`、`cookie`、`location` | HTML 文档层面的快捷入口（建在 DOM `Document` 上） |
| 元素家族 | `HTML*Element`（`HTMLInputElement`、`HTMLDialogElement`、`HTMLTemplateElement`…） | 每种标签独有的属性与方法 |
| 表单 | `HTMLFormElement`、`FormData`、`elements`、`.value`/`.checked`/`.files` | 读取与提交表单数据 |
| 原生校验 | Constraint Validation API、`ValidityState`、`checkValidity()`/`reportValidity()`、`required`/`pattern`/`min`/`max` | 浏览器内置的表单约束校验 |
| 结构与复用 | `HTMLTemplateElement`（`content`）、`<slot>`、`insertAdjacentHTML()` | 声明片段、内容分发、批量插入 |

> 元素接口与语义清单见 [MDN HTML 元素](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Element) 与 [HTML 规范](https://html.spec.whatwg.org/)。

## 宿主作用域

- **Window**：完整可用（前提是已解析出 HTML 文档）。
- **Worker**：**没有 HTML DOM**，无法创建 `HTMLElement`；可在主线程用 `DOMParser` 解析，再传结构化数据进 Worker。
- **服务端运行时**：同 DOM，靠三方 DOM 库。

## 异步与取消

元素属性读写、`FormData` 收集、`checkValidity()` 都是同步。表单 `submit()` 触发网络导航（异步走 Fetch/请求层）；`<dialog>.showModal()` 同步显示。本页接口本身无 `AbortSignal`，事件与 `AbortController` 见各自页面。

## 安全与权限边界

- **客户端校验只是体验层**：Constraint Validation 可被绕过，**服务端必须重新校验**，别把 `required`/`pattern` 当安全。
- `innerHTML` / `insertAdjacentHTML` / 未净化的 `template` 内容插入不可信 HTML → XSS（根因与防护见 [DOM](/parts/document/DOM) 安全段）。
- `<template>` 的内容在主文档中**不执行脚本、不加载图片**，直到被克隆插入——这是它适合做占位/片段的安全前提。

## 生命周期与资源释放

元素随其从文档移除而可回收，注意别在 JS 里长期持有已删除元素的引用（detached 泄漏，见 [DOM](/parts/document/DOM)）。`template.content` 是一个独立 `DocumentFragment`，可反复克隆复用而不消耗原始内容。`dataset` 与元素属性双向同步。

## 选型边界与兼容性

- **优先用有对应语义的原生元素**（`<button>`、`<dialog>`、`<label>`）而非 `div`+JS，换来免费的键盘/焦点/无障碍。
- **需要封装复用组件** → Web Components（自定义元素 + Shadow DOM，待建页），别在原生元素层面硬造。
- **canvas/audio/video** 的绘制与媒体接口归[图形与渲染](/parts/draw/)、[音视频与语音](/parts/av/)。
- **兼容性**：HTML 元素接口基础面全平台一致；较新元素/能力（`<dialog>`、`popover`、`showModal`）有支持差异，使用前按目标环境检测或降级。

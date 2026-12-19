---
tier: T1
---

# Web Components

前端组件长期被框架绑架：同一个日期选择器，React / Vue / Angular 各写一套，跨栈不能复用，升级还互相拖累。**Web Components**（Custom Elements + Shadow DOM + 模板/插槽，规范约 2013 起草、v1 于 2016–2018 稳定）让浏览器原生就能定义**带私有样式与DOM 的可复用自定义元素**——用标准标签 `<my-widget>` 在任何框架甚至无框架页面里直接用，封装边界由 Shadow DOM 提供。它是"平台级组件"，不替代框架，而是让组件脱离框架存在。

**今天你通常会在这些地方用到它：**

- **跨框架复用组件**：一套元素，React/Vue/原生都能用。
- **强封装的 UI 部件**：样式与内部结构不污染外部、也不被外部误伤。
- **可嵌入的第三方挂件**：播放器、表单控件、客服气泡。

## 主要接口

| 支柱 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 自定义元素 | `customElements.define()`、`HTMLElement` 子类、`connectedCallback()`/`disconnectedCallback()`/`attributeChangedCallback()`、`observedAttributes` | 定义标签及其生命周期、响应属性变化 |
| 升级与异步定义 | `customElements.whenDefined()`、`upgrade()`、自动加载 | 处理"标签先于定义出现" |
| Shadow DOM | `attachShadow({mode})`、`ShadowRoot`、`open`/`closed` | 建私有 DOM 子树与样式作用域 |
| 内容分发 | `<slot>`、`assignedNodes()`、slotchange 事件 | 把外部内容投影进 Shadow 树 |
| 模板 | `<template>`、`template.content` | 声明不立即生效的结构片段 |

> 用法见 [MDN Web Components](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_components)。

## 宿主作用域

- **Window**：完整可用（依赖 DOM）。
- **Worker**：**不可用**——没有文档与元素可注册。
- **服务端运行时**：原生不提供；SSR 需专门的 hydration 方案。

## 异步与取消

定义元素、`connectedCallback` 同步执行；**自定义元素是异步定义的**——解析到未知标签时会先以普通 `HTMLElement` 出现，待 `define()` 后"升级（upgrade）"，可用 `whenDefined()` 等待。Shadow DOM 的事件**默认不跨越 Shadow 边界**（除非 `composed:true`），冒泡行为特殊。无 `AbortSignal`；销毁靠断开连接与 `disconnectedCallback` 清理。

## 安全与权限边界

- **不需要安全上下文**。
- **`open` vs `closed` shadow 只是样式/访问约定，不是安全边界**——`closed` 不阻止恶意脚本，别拿它当隔离机密。
- 内部渲染不可信内容仍走 `innerHTML`/`textContent` 的老 XSS 规则（见 [DOM](/parts/document/DOM)）。
- 自定义元素的属性常反映到内部渲染，需自己校验。

## 生命周期与资源释放

自定义元素有明确连接生命周期：`constructor`→（升级）→`connectedCallback`（入树）→`attributeChangedCallback`→`disconnectedCallback`（出树）。**在 `disconnectedCallback` 里解绑全局监听、定时器、观察器**，否则反复挂载/卸载会泄漏。Shadow Root 随宿主元素移除而回收。

## 选型边界与兼容性

- **要跨框架、可复用、强封装的原生组件** → Web Components；**只在单一框架内**用该框架组件更顺手。
- **只是复用 HTML 片段**、不需封装 → `<template>` 就够（见 [HTML 元素与语义](/parts/document/html)）。
- 与 HTML 元素基础、Shadow DOM 树操作建立在 [DOM](/parts/document/DOM) 之上。
- **兼容性**：Custom Elements v1 与 Shadow DOM 现代浏览器普遍支持；`adoptedStyleSheets`、声明式 Shadow Root（`delegatesFocus`、`attachShadow` 新选项）支持度不一，使用前检测。

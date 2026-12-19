---
tier: T1
---

# CSSOM

改网页样式最早只有两条路：换 `class`，或拼字符串写 `style` 属性——既读不到"浏览器层叠后到底用了哪条规则"，也无法在运行时增删具体规则。**CSSOM（CSS Object Model）**（W3C，约 2011–2013 定稿）把 CSS 样式表建成和 DOM 平级的对象模型：规则、声明块、媒体查询都能读能写，还能查任意元素的最终计算值和媒体条件。它是 `<style>`/`<link>` 之外，用 JavaScript 操作样式的正规入口。

**今天你通常会在这些地方用到它：**

- **动态换肤 / 主题**：切换样式表、改 CSS 自定义属性（变量）。
- **运行时注入或删改规则**：编辑器、按需样式、A/B。
- **读取层叠后的真实样式**：`getComputedStyle()`。
- **响应式判断**：`matchMedia()` 查询/监听断点。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 样式表 | `document.styleSheets`、`CSSStyleSheet`、`insertRule()`/`deleteRule()` | 读、增、删整张样式表的规则 |
| 构造式样式表 | `new CSSStyleSheet()`、`adoptedStyleSheets` | 在文档/Shadow Root 间复用同一份样式表 |
| 规则 | `CSSRule`、`CSSStyleRule`、`CSSMediaRule` | 访问单条规则及其选择器与声明 |
| 声明块 | `CSSStyleDeclaration`、`element.style`、`setProperty()`/`getPropertyValue()` | 读写一组"属性:值"，含 CSS 变量 |
| 计算值 | `getComputedStyle()` | 读取层叠与继承后的最终值 |
| 媒体查询 | `matchMedia()`、`MediaQueryList`、`change` 事件 | 查询并监听媒体条件 |

> 完整接口见 [MDN CSSOM](https://developer.mozilla.org/zh-CN/docs/Web/API/CSS_Object_Model)。

## 宿主作用域

- **Window**：完整可用。
- **Worker**：无文档样式表，不能用 `getComputedStyle`/`document.styleSheets`；构造式 `CSSStyleSheet` 主要用于主线程与 Shadow Root。
- **服务端运行时**：不提供。

## 异步与取消

规则读写、`getComputedStyle()`、`setProperty()` 都是**同步**的，且同步读取会**强制样式计算甚至布局回流**。`<link>` 样式表加载是异步的（`load`/`error` 事件）；`matchMedia()` 靠 `MediaQueryList` 的 `change` 事件通知，监听用 `addEventListener('change', …)`，取消靠 `removeEventListener`（现代也可传 `AbortSignal`）。

## 安全与权限边界

- **不需要安全上下文**。
- **跨源样式表不可读**：读来自其它源的 `<link>` 表的 `cssRules` 会抛 `SecurityError`，除非该样式以 CORS 许可加载。
- 运行时注入的 CSS 若不来自可信来源，可能造成样式覆盖 / 界面伪装；把用户输入写进 `setProperty` 或 `insertRule` 前要过滤。

## 生命周期与资源释放

动态建的 `<style>`/`<link>`/`CSSStyleSheet` 不用时应移除或从 `adoptedStyleSheets` 撤下，否则长期堆积影响内存与匹配性能。`getComputedStyle()` 每次调用都触发计算，别在滚动/动画循环里高频读。

## 选型边界与兼容性

- 需要**读/改样式对象、动态规则、查询媒体**：CSSOM。
- 只是切主题状态：**改 class 或 CSS 变量**更轻，不必操作规则对象。
- **元素级补间动画** → [动画](/parts/document/animation)（WAAPI），别靠 `getComputedStyle` 轮询。
- `getComputedStyle`/布局读写引发的性能问题 → [性能与观察](/parts/performance/)。
- **兼容性**：`styleSheets`/规则/`matchMedia`/`getComputedStyle` 全平台一致；构造式样式表与 Houdini `CSS.registerProperty` 支持度较新、需按环境检测。

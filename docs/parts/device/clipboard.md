---
tier: T1
---

# 剪贴板

复制粘贴曾经只有一套"上古"写法：监听 `copy` / `paste` 事件、塞一个隐藏 textarea、再调同步的 `document.execCommand('copy')`——权限语义混乱、只能处理文本、写法处处是坑。**Clipboard API**（`navigator.clipboard`）把它换成基于 Promise 的异步读写，支持文本、图片、HTML 等多种 MIME 类型。

**今天你通常会在这些地方用到它：**

- 一键复制分享链接、验证码、口令。
- 富文本 / 图片粘贴进编辑器。
- 拦截 `paste`、把粘贴内容先清洗再插入。
- 跨应用拖拽时的数据协商。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 异步读写 | `navigator.clipboard.readText()` / `writeText()` | 最常用：纯文本 |
| 富内容 | `navigator.clipboard.read()` / `write()`、`ClipboardItem` | 图片 / HTML / 多类型 |
| 传统事件 | `copy` / `paste` / `cut`、`ClipboardEvent.clipboardData` | 拦截并改写粘贴内容 |
| 变化通知 | `clipboardchange` 事件 | 监听剪贴板更新（支持有限） |

> 完整用法见 [MDN Clipboard API](https://developer.mozilla.org/zh-CN/docs/Web/API/Clipboard_API)。

## 宿主作用域

- **Window**：可用（需安全上下文）。
- **Worker**：剪贴板是文档 / 用户交互级能力，Worker 里一般用不到。

## 使用前提与边界

- **安全上下文必需**：非 HTTPS 下 `navigator.clipboard` 不出现。
- **用户激活**：`writeText` 通常要手势（如点击）里调；`read` 在 Firefox / Safari 还会**弹权限**，不要静默反复调用。
- **焦点**：要求文档有焦点（`document.hasFocus()`），后台标签页会被拒。
- **图片 / 文件**类型各浏览器支持度不一，以 BCD 为准。

## 选型边界与兼容性

- 纯 http 环境或老浏览器：`document.execCommand('copy')` 虽已废弃，仍是最广兜底——用上面的 `catch` 走它。
- 拖拽传数据用 `DataTransfer`，不经过剪贴板 API。
- 需要"监听剪贴板变化"目前不普遍，别当稳定能力依赖。

## 最小示例

```js
// 写：多数浏览器要求"安全上下文 + 用户手势"里调用
btn.onclick = () => navigator.clipboard.writeText(text).catch(fallback);
// 读：权限更严（Firefox / Safari 弹授权），失败要降级
const text = await navigator.clipboard.readText();
// 拦截粘贴：先清洗再落 DOM
el.addEventListener('paste', (e) => {
  const html = e.clipboardData.getData('text/html');
  e.preventDefault(); insert(sanitize(html));
});
```

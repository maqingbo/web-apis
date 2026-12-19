---
tier: T1
---

# 界面模式

页面不总是待在同一块窗口里：看视频要**全屏**、玩 3D/射击要**锁住鼠标**、做菜单/工具提示/模态曾经全靠手写定位、点击外部关闭和层级管理，脆弱又不无障碍。**界面模式**这一组把"进入某种特殊交互状态"标准化：**Fullscreen API**（元素占满屏幕）、**Pointer Lock API**（把指针锁进元素、拿相对位移）、**Popover API**（原生声明式浮层，自动处理层叠、点外部关闭、焦点管理）。共同点：都需要用户手势、都有明确的退出与转义语义。页面视觉过渡（View Transitions）在概念上也算"界面切换"，但它是动画层，正文见 [动画](/parts/document/animation)。

**今天你通常会在这些地方用到它：**

- **视频/图片/演示全屏**、沉浸阅读。
- **第一人称 3D、游戏、地图拖拽**（Pointer Lock 拿 `movementX/Y`）。
- **下拉菜单、工具提示、Toast、命令面板**（Popover，替代手写弹层）。

## 主要接口

| 能力 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 全屏 | `requestFullscreen()`、`document.exitFullscreen()`、`fullscreenElement`、`fullscreenchange`/`fullscreenerror` | 让元素进入/退出全屏 |
| 屏幕 Wake Lock（配合） | `navigator.wakeLock.request('screen')` | 全屏播放时防息屏（属设备组，交叉引用） |
| 指针锁定 | `requestPointerLock()`、`document.pointerLockElement`、`movementX`/`movementY` | 锁指针、读相对位移 |
| 浮层 | `popover` 属性、`showPopover()`/`hidePopover()`/`togglePopover()`、`popoverhintarget`、`beforetoggle`/`toggle` 事件 | 声明式浮层与触发按钮 |

> 用法见 [MDN Fullscreen](https://developer.mozilla.org/zh-CN/docs/Web/API/Fullscreen_API) / [Popover API](https://developer.mozilla.org/zh-CN/docs/Web/API/Popover_API)。

## 宿主作用域

- **Window**：可用（都作用于文档/元素）。
- **Worker**：不可用，无界面可操作。
- **服务端运行时**：不提供。

## 异步与取消

- **Fullscreen / Pointer Lock**：`request*()` 返回 Promise；进入需**用户手势**，且同一时间文档只有一层全屏。退出：`document` 内 Esc 自动退出，也可代码 `exitFullscreen()`/`exitPointerLock()`；靠 `fullscreenchange`/`pointerlockchange` 事件感知状态。
- **Popover**：`showPopover()` 等**同步**；"自动关闭"型（`auto`）点外部/按 Esc 即关，`hint` 型不会自动关。用 `beforetoggle`/`toggle` 事件响应。

## 安全与权限边界

- **Fullscreen、Pointer Lock 都需要 transient user activation（用户手势）**；无手势直接请求会被拒。Pointer Lock 在非安全上下文受限。
- **Permissions Policy** 可禁用全屏等能力（如被 iframe 策略关掉）。
- Popover 的顶层渲染（top layer）改变 z 轴归属，别再用传统 `z-index` 思维叠加；`closed` 与否决定能否被外部点击关闭。

## 生命周期与资源释放

全屏/指针锁是**临时状态**：切标签页、按 Esc、失去焦点都可能被浏览器退出，代码要靠 change 事件同步 UI、别假设状态一直在。Wake Lock 释放后要重新申请。Popover 元素常驻 DOM，靠 `hidden`/toggle 控制显隐。

## 选型边界与兼容性

- **沉浸式临时状态（全屏、锁指针、原生浮层）**：本页这组。
- **页面/元素状态间的平滑视觉过渡** → [动画](/parts/document/animation)（View Transitions）。
- **模态且要"挡住"交互**：原生 `<dialog>.showModal()` 常比 Popover 更合适（见 [HTML 元素与语义](/parts/document/html)）。
- **Wake Lock（防息屏）归设备与传感器组**。
- **兼容性**：Fullscreen/Pointer Lock 支持广（前缀/差异需处理）；**Popover API 较新**，需按目标环境检测并准备手写弹层降级。

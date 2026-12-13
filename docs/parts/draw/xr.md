---
tier: T1
---

# WebXR

在 WebXR 之前，网页碰不到头显、AR 眼镜的空间数据——早期 WebVR API 只给了有限的位姿、且已废弃。要 immersive，过去只能装原生应用。**WebXR Device API** 让网页访问沉浸式设备的**空间追踪、控制器输入与逐眼渲染**，把 WebGL/WebGPU 场景投射进 VR/AR。它以渲染管线为核心，因此正文之家设在**图形与渲染**，与 WebGL/WebGPU 配套；设备枚举与权限部分参见[设备与传感器](/parts/device/)。

**今天你通常会在这些地方用到它：**

- **沉浸式 3D 展示 / 看房看车**：用户在 VR 里走动查看模型。
- **AR 摆放与试用**：把商品、家具放到真实桌面上。
- **空间标注与培训**：AR 中做命中测试、放置信息锚点。
- **沉浸式游戏 / 协作**：控制器与手部追踪驱动交互。

## 主要接口

| 主题 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 设备与会话 | `navigator.xr`、`XRSystem`、`XRSession`、`isSessionSupported()`、`requestSession()` | 检测 XR 支持并请求 immersive-vr / immersive-ar 会话 |
| 空间与视图 | `XRReferenceSpace`、`XRFrame`、`XRView`、`XRViewerPose` | 获取头部/相机位姿，驱动每眼渲染 |
| 输入 | `XRInputSource`、`XRHand` | 读取控制器、手部追踪与命中测试 |
| 图层合成 | `XRWebGLLayer`、`XRWebGLBinding`、`XRLayer` | 把 WebGL/WebGPU 画面合成进 XR 会话 |
| 命中与锚点 | `XRHitTestSource`、`XRAnchor` | AR 中做平面命中测试与空间锚定 |

> 完整接口见 [MDN WebXR Device API](https://developer.mozilla.org/zh-CN/docs/Web/API/WebXR_Device_API)。本页只讲 WebXR，不讲已废弃的 WebVR。

## 宿主作用域

- **Window**：可用（依赖渲染上下文与设备权限）。
- **Worker**：不适用——会话、`XRFrame` 与图层都要在主线程配合渲染。
- **服务端运行时**：不提供。

## 异步与取消

- `isSessionSupported()`、`requestSession()` 返回 Promise；渲染由 `session.requestAnimationFrame()` 逐帧驱动。
- 会话结束（用户退出、`session.end()`）要停止循环并释放 `XRWebGLLayer`、着色器与缓冲区等资源。

## 安全与权限边界

- **必须安全上下文（HTTPS）**。
- 会话需由**用户手势**发起；访问设备按权限模型授权。
- 实际支持度按目标设备与浏览器发布说明确认（并非所有浏览器/设备都开）。

## 生命周期与资源释放

`XRSession` 结束、`XRFrame` 每帧更新都要正确接管线；GPU 资源随 WebXR 图层与上下文释放。设备丢失/会话中断需回退到非沉浸提示。

## 选型边界与兼容性

- **要真·沉浸式空间体验且有 XR 设备**：WebXR。
- **只是网页里看个 3D 模型**：普通 WebGL + [Three.js](https://threejs.org/) 更省事。
- **无 XR 支持时**：提供 360°/伪 AR 降级。
- **兼容性**：主要在支持 XR 的浏览器与头显上，桌面普通浏览器多数不可用，务必能力检测。

## 生态与常见上层库

以下为封装 WebXR/WebGL 的**非标准上层库、不占独立正文页**：

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| A-Frame | 基于 HTML 实体/组件的 WebXR 框架（构建在 Three.js 上） | 快速搭 VR/AR 场景、声明式组合 |
| `<model-viewer>` | 一个自定义元素即可展示 3D/AR 模型 | 商品级 3D 展示、轻量 AR 试放 |
| Babylon.js | 自带 WebXR 支持、场景/相机/物理 | 需要引擎级 XR 交互与工具链 |

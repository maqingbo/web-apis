---
tier: T1
---

# WebXR

WebXR Device API 让网页访问沉浸式设备（头显、AR 眼镜）的空间追踪、控制器输入与逐眼渲染能力，把 WebGL / WebGPU 场景投射到 VR / AR 环境中。它以渲染管线为核心，因此正文之家设在**图形与渲染**，与 WebGL / WebGPU 配套讲解；设备枚举与权限部分可参见[设备与传感器](/parts/device/)。

## 主要接口

下面的地图表示本主题计划覆盖的知识范围，不代表每一项都已经有独立文章。

| 主题 | 接口 | 作用 |
| --- | --- | --- |
| 设备与会话 | `navigator.xr`、`XRSystem`、`XRSession` | 检测 XR 支持并请求 immersive-vr / immersive-ar 会话 |
| 空间与视图 | `XRReferenceSpace`、`XRFrame`、`XRView`、`XRViewerPose` | 获取头部、手部与相机位姿，驱动每眼渲染 |
| 输入 | `XRInputSource`、`XRHand` | 读取控制器、手部追踪与命中测试 |
| 图层合成 | `XRWebGLLayer`、`XRWebGLBinding`、`XRLayer` | 把 WebGL / WebGPU 画面合成进 XR 会话 |
| 命中与锚点 | `XRHitTestSource`、`XRAnchor` | AR 中做平面命中测试与空间锚定 |

## 边界与现状

- WebXR 取代了早期的 WebVR API（后者已废弃），正文只讲 WebXR。
- 需要安全上下文（HTTPS）与用户手势发起会话；实际支持度按目标设备与浏览器发布说明确认。

## 相关专题

- [图形与渲染](/parts/draw/)
- [设备与传感器](/parts/device/)
- [音视频与语音](/parts/av/)

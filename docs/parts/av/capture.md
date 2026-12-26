---
tier: T1
---

# 设备采集与录制

网页想碰摄像头和麦克风，早年得装 Flash 或 NPAPI 插件。**Media Capture and Streams** 用一句 `getUserMedia()` 把 `MediaStream` 直接交给页面，配上 `MediaRecorder` 录制、`getDisplayMedia` 共享屏幕——视频会议、扫码、在线录音这类能力才真正跑在浏览器里。它们都围绕**一条 `MediaStream` 轨道链**：采集 → 预览 / 处理 → 录制或推流。实时通信那半边在 [WebRTC](/parts/av/webrtc)，本页只管采集与录制。

**今天你通常会在这些地方用到它：**

- 拍照 / 上传头像、扫码（QR / 条码）。
- 录制音视频（留言、面试、屏幕演示）。
- 屏幕 / 窗口共享。
- 喂给 WebRTC 做通话，或喂给 WebCodecs 做本地处理。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 采集 | `navigator.mediaDevices.getUserMedia()`、`getDisplayMedia()`、`enumerateDevices()` | 开摄像头 / 麦克风、共享屏幕、列设备 |
| 轨道 | `MediaStream`、`MediaStreamTrack`、`getTracks()`、`applyConstraints()`、`track.stop()` | 组合流、调分辨率、**停止以释放设备** |
| 录制 | `MediaRecorder`、`ondataavailable`、`stream` 事件、`mimeType` | 把流录成分段 Blob |
| 拍照 | `ImageCapture`、`takePhoto()` | 从视频轨抓静态照 |

> 完整用法见 [MDN Media Capture and Streams](https://developer.mozilla.org/zh-CN/docs/Web/API/Media_Capture_and_Streams_API)。

## 宿主作用域

- **Window**：采集在主文档，需安全上下文。
- **Worker**：`getUserMedia` 不在 Worker 里；把采集到的帧 `postMessage` 给 Worker 处理，或用 OffscreenCanvas（见 [OffscreenCanvas](/parts/draw/offscreenCanvas)）。

## 执行模型

Promise（授权异步、可能被拒）+ 事件流（`MediaRecorder` 的 `dataavailable`）+ 轨道生命周期（`mute` / `ended` / `devicechange`）。

## 使用前提与边界

- **必须安全上下文**：非 HTTPS / 非 localhost 时 `mediaDevices.getUserMedia` 直接不存在或被拒。
- **用户授权**：首次弹权限框，可被拒或运行中被撤销——把拒绝当正常分支，给替代路径（如改为上传文件）。
- **释放**：不用了必须 `track.stop()`，否则摄像头 / 麦克风一直被占用（指示灯常亮、耗电）。
- **录制格式**：`MediaRecorder` 支持的封装因浏览器而异（Chromium 偏 webm/vp8/opus，Safari 偏 mp4），先 `MediaRecorder.isTypeSupported()` 探测。

## 选型边界与兼容性

- 实时点对点通话 / 低延迟：走 [WebRTC](/parts/av/webrtc)，不是把整段录下来。
- 要逐帧编解码 / 自管管线：接 [WebCodecs](/parts/av/webcodecs)。
- 屏幕共享 `getDisplayMedia` 由用户当场选屏，且通常也要用户手势。

## 生态与常见上层库

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| barcode-detector / zxing-js（非标准） | 从视频帧识别条码 / 二维码 | 做扫码 |
| RecordRTC（非标准） | 封装 getUserMedia + MediaRecorder 的录制 | 要跨浏览器一致的录音录像 |

## 最小示例

```js
const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
video.srcObject = stream;
await video.play();
const rec = new MediaRecorder(stream);
rec.ondataavailable = (e) => chunks.push(e.data);
rec.start();
// ……
rec.stop();
stream.getTracks().forEach((t) => t.stop());   // 关键：停轨，否则摄像头指示灯常亮
```

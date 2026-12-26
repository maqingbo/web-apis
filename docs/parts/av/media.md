---
tier: T1
---

# 媒体元素与播放控制

`<video>` / `<audio>` 在 HTML5 之前只是一段能放的资源，控制条长得怎么样、能不能用 JS 干预，全看浏览器心情。HTML5 的 **`HTMLMediaElement`** 给了一统的接口——播放、暂停、seek、音量、倍速、缓冲状态、字幕都能用脚本控制——于是一整套"网页播放器"生态（弹幕、倍速、自适应码流、画中画）都建在这块地基上。它管的是"一个媒体元素的播放控制面"，更底层的数据喂给与 DRM 见 [流媒体与内容保护](/parts/av/mse)。

**今天你通常会在这些地方用到它：**

- 站内视频 / 音频播放、倍速与音量控制。
- 自定义控制条（自己画按钮，绑这些属性与方法）。
- 进度 / 缓冲可视化（读 `currentTime`、`buffered`）。
- 无障碍字幕（`<track>` 与 `TextTrack`）。
- 画中画、投屏等播放模式。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 控制 | `play()` / `pause()` / `currentTime` / `volume` / `muted` / `playbackRate` | 播放、暂停、定位、音量与倍速 |
| 状态 | `readyState`、`paused`、`ended`、`duration`、`buffered`、`played` | 判断能不能播、播到哪、缓冲了多少 |
| 事件 | `loadedmetadata`、`timeupdate`、`waiting`、`canplay`、`ended`、`error` | 驱动 UI 与错误处理 |
| 源 | `src`、`<source>`、`preload`、`canPlayType()` | 指定与探测可播放的媒体 |
| 字幕 | `<track>`、`TextTrack`、`addTextTrack()` | 字幕、章节等定时文本 |

> 完整属性 / 事件 / 方法见 [MDN HTMLMediaElement](https://developer.mozilla.org/zh-CN/docs/Web/API/HTMLMediaElement)。

## 宿主作用域

- **Window**：媒体元素是 DOM 元素，只在页面里。
- **Worker**：没有 `<video>` / `<audio>`；处理音频请用 Web Audio 的 `AudioContext`（见 [Web Audio](/parts/av/webaudio)）。

## 执行模型

异步、事件驱动：`src` 变更后经 `loadedmetadata → canplay` 才就绪；`play()` 返回 Promise（自动播放被拦时 reject）。`timeupdate` 约每 250ms 触发一次，别拿它做逐帧动画（用 `requestVideoFrameCallback`）。

## 使用前提与边界

- **自动播放策略**：有声音频 / 视频通常要在用户手势里 `play()`；静音（`muted`）多半可自动播。各家规则与"用户参与"判定不同，务必 `.catch()` 并给手动兜底。
- **编解码支持差异**：同格式不是所有浏览器都能解；用 `canPlayType()` 或 MediaCapabilities 探测、提供多 `<source>` 降级，别假设"支持 MP4"。
- 跨源媒体的精细计时受 `Timing-Allow-Origin` 限制（见 [导航与资源计时](/parts/performance/navigation-resource)）。

## 选型边界与兼容性

- 要"喂自己的分片数据 / 做自适应码流 / DRM"：用 [MSE + EME](/parts/av/mse)，`<video>` 只是最终的播放出口。
- 要"低延迟采集 / 推流"：走 [设备采集与录制](/parts/av/capture) 或 WebRTC，而不是播放一个 URL。
- 兼容：基础播放全平台一致；画中画、`playbackRate` 精度、编解码与字幕样式各家有差——以 BCD 为准。

## 生态与常见上层库

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| hls.js（非标准） | 用 MSE 在浏览器里播 HLS | 源是 `.m3u8` 且要跨浏览器 |
| Vidstack / Plyr / video.js（非标准） | 封装控制条、主题、字幕 UI | 快速做出统一外观的播放器 |

## 最小示例

```js
const media = document.querySelector('video');
media.addEventListener('loadedmetadata', () =>
  console.log('时长', media.duration));
// play() 必须在用户手势里调，否则会被自动播放策略 reject
media.addEventListener('error', () => console.warn('解码失败，需换格式或降级'));
button.addEventListener('click', () => media.play().catch(() => {/* 引导用户手动播 */}));
```

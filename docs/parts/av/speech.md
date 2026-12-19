---
tier: T1
---

# Web Speech

Web Speech 在浏览器内完成语音的两端：**语音合成（TTS）** 由 `SpeechSynthesisUtterance`、`speechSynthesis` 驱动，**语音识别（STT）** 由 `SpeechRecognition` / `SpeechRecognitionEvent` 提供。它与[音视频与语音](/parts/av/)的采集、编解码链路相邻，语音作为媒体的一种，正文之家设在本分类。

## 主要接口

下面的地图表示本主题计划覆盖的知识范围，不代表每一项都已经有独立文章。

| 主题 | 接口 | 作用 |
| --- | --- | --- |
| 语音合成 | `speechSynthesis`、`SpeechSynthesisUtterance`、`SpeechSynthesisVoice` | 把文本合成为语音并管理音色、语速、音量 |
| 语音识别 | `SpeechRecognition`、`SpeechRecognitionEvent`、`SpeechRecognitionErrorEvent` | 把麦克风语音转写为文本 |

## 兼容性提示

- 语音合成（TTS）各主流浏览器普遍支持；**语音识别（STT）长期没有正式标准**，主要由 Chromium 系以 `webkitSpeechRecognition` 前缀实现，且多数依赖厂商云端。Safari 有独立实现，Firefox 基本缺位。
- 采集语音需要麦克风权限与安全上下文（HTTPS）；识别结果属于敏感个人信息，注意用户授权与数据去向。
- 与[浏览器内建 AI](/parts/ai/)的设备端模型是不同族能力，别混用。

## 相关专题

- [音频与视频](/parts/av/)
- [设备与传感器](/parts/device/)
- [浏览器内建 AI](/parts/ai/)

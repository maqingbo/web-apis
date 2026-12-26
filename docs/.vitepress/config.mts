import { defineConfig } from 'vitepress'

const base = '/web-apis/'

export default defineConfig({
  base,
  outDir: '../dist',
  appearance: 'dark',
  // 仓库维护用的文件不进入发布产物：ECharts 配置记录、构建脚本与测试草稿。
  srcExclude: ['**/全景图chart配置代码.md'],
  rewrites: {
    'README.md': 'index.md',
    'parts/map/README.md': 'parts/map/index.md',
    'parts/fundamentals/README.md': 'parts/fundamentals/index.md',
    'parts/document/README.md': 'parts/document/index.md',
    'parts/getData/README.md': 'parts/getData/index.md',
    'parts/storage/README.md': 'parts/storage/index.md',
    'parts/draw/README.md': 'parts/draw/index.md',
    'parts/av/README.md': 'parts/av/index.md',
    'parts/workers/README.md': 'parts/workers/index.md',
    'parts/performance/README.md': 'parts/performance/index.md',
    'parts/security/README.md': 'parts/security/index.md',
    'parts/device/README.md': 'parts/device/index.md',
    'parts/server/README.md': 'parts/server/index.md',
    'parts/ai/README.md': 'parts/ai/index.md',
    'parts/crypto/README.md': 'parts/crypto/index.md'
  },
  title: 'Web API 知识地图',
  description: '系统梳理浏览器 API、运行机制与能力边界',
  head: [
    ['link', { rel: 'icon', href: `${base}images/icon.png` }]
  ],
  lastUpdated: true,
  markdown: {
    lineNumbers: true
  },
  transformPageData(pageData) {
    const frontmatter = pageData.frontmatter

    // Keep the existing VuePress home-page frontmatter working unchanged.
    if (frontmatter.home === true && !frontmatter.layout) {
      frontmatter.layout = 'home'
      frontmatter.hero = {
        name: frontmatter.heroText,
        tagline: frontmatter.tagline,
        image: frontmatter.heroImage,
        actions: frontmatter.actionText && frontmatter.actionLink
          ? [
              {
                theme: 'brand',
                text: frontmatter.actionText,
                link: frontmatter.actionLink
              }
            ]
          : []
      }
    }
  },
  themeConfig: {
    logo: '/images/logo.svg',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            displayDetails: '显示详细结果',
            resetButtonTitle: '清除搜索条件',
            backButtonTitle: '关闭搜索',
            noResultsText: '没有找到相关结果',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },
    nav: [
      { text: '主站', link: 'https://maqingbo.com' },
      { text: 'GitHub', link: 'https://github.com/maqingbo/web-apis' }
    ],
    lastUpdated: {
      text: '上次更新'
    },
    outline: {
      level: [2, 3]
    },
    // 四大块：基础 → 核心能力 → 安全与观测 → 平台扩展，与 parts/map/README.md 的 13 分类表一一对应。
    // 「安全与观测」里：密码学与身份是可调用能力域；安全模型是作用在所有能力之上的透镜；性能与观察度量能力表现。
    // 地基合并（平台基础 + 二进制数据与文件 → 基础与数据模型，Streams/SAB 的唯一正文之家）；
    // WebRTC 媒体侧归音视频、连接侧归网络；Web Animations/View Transitions 归文档与界面；Web Speech 归音视频；消息与推送归并发·后台。
    sidebar: [
      { text: '总览', link: '/parts/map/' },
      { text: 'API 总索引', link: '/parts/map/api-index' },
      { text: '其他机制', link: '/parts/map/misc' },
      { text: 'Web API 怎么演进', link: '/parts/map/api-evolution' },
      {
        text: '基础',
        collapsed: false,
        items: [
          {
            text: '基础与数据模型',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/fundamentals/' },
              { text: '事件模型', link: '/parts/fundamentals/event' },
              { text: '消息通信', link: '/parts/fundamentals/messaging' },
              { text: 'Blob 与文件', link: '/parts/fundamentals/blob-file' },
              { text: '字节与内存', link: '/parts/fundamentals/memory' },
              { text: '文本与编码', link: '/parts/fundamentals/encoding' },
              { text: 'URL 与查询串', link: '/parts/fundamentals/url' },
              { text: 'Streams', link: '/parts/fundamentals/streams' },
              { text: 'WebAssembly', link: '/parts/fundamentals/webassembly' },
              { text: '取消操作', link: '/parts/fundamentals/abort' }
            ]
          }
        ]
      },
      {
        text: '核心能力',
        collapsed: false,
        items: [
          {
            text: '文档与界面',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/document/' },
              { text: 'DOM', link: '/parts/document/DOM' },
              { text: 'HTML 元素与语义', link: '/parts/document/html' },
              { text: '页面与窗口', link: '/parts/document/navigation' },
              { text: '动画', link: '/parts/document/animation' },
              { text: '拖放', link: '/parts/document/dragdrop' },
              { text: 'CSSOM', link: '/parts/document/cssom' },
              { text: '界面模式', link: '/parts/document/interfaceModes' },
              { text: 'Web Components', link: '/parts/document/webcomponents' },
              { text: '元素观察', link: '/parts/document/observers' },
              { text: '无障碍', link: '/parts/document/a11y' }
            ]
          },
          {
            text: '网络与数据传输',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/getData/' },
              { text: 'XMLHttpRequest', link: '/parts/getData/XHR' },
              { text: 'SSE（服务端推送）', link: '/parts/getData/sse' },
              { text: 'WebSocket', link: '/parts/getData/websocket' },
              { text: 'Fetch', link: '/parts/getData/fetch' },
              { text: 'Payment Request', link: '/parts/getData/payment' },
              { text: 'WebTransport', link: '/parts/getData/webtransport' }
            ]
          },
          {
            text: '数据存储与缓存',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/storage/' },
              { text: 'Cookie', link: '/parts/storage/cookie' },
              { text: 'Web Storage', link: '/parts/storage/webStorage' },
              { text: 'IndexedDB', link: '/parts/storage/indexDB' },
              { text: 'Cache API', link: '/parts/storage/cache' },
              { text: '配额与持久化', link: '/parts/storage/quota' },
              { text: 'OPFS', link: '/parts/storage/opfs' }
            ]
          },
          {
            text: '图形与渲染',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/draw/' },
              { text: 'SVG', link: '/parts/draw/svg' },
              { text: 'Canvas 2D', link: '/parts/draw/canvas' },
              { text: '图像数据与资源', link: '/parts/draw/imageData' },
              { text: 'OffscreenCanvas', link: '/parts/draw/offscreenCanvas' },
              { text: 'WebGL', link: '/parts/draw/webgl' },
              { text: 'WebGPU', link: '/parts/draw/webGPU' },
              { text: 'WebXR', link: '/parts/draw/xr' }
            ]
          },
          {
            text: '音视频与语音',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/av/' },
              { text: '媒体元素与播放控制', link: '/parts/av/media' },
              { text: '设备采集与录制', link: '/parts/av/capture' },
              { text: 'Web Audio', link: '/parts/av/webaudio' },
              { text: 'Web Speech', link: '/parts/av/speech' },
              { text: 'WebRTC', link: '/parts/av/webrtc' },
              { text: '流媒体与内容保护', link: '/parts/av/mse' },
              { text: 'WebCodecs', link: '/parts/av/webcodecs' }
            ]
          },
          {
            text: '并发、后台与推送',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/workers/' },
              { text: 'Web Workers', link: '/parts/workers/webworkers' },
              { text: 'Service Worker', link: '/parts/workers/serviceworker' },
              { text: '消息与推送', link: '/parts/workers/push' },
              { text: 'PWA 与应用化', link: '/parts/workers/pwa' }
            ]
          },
          {
            text: '设备与传感器',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/device/' },
              { text: '地理位置', link: '/parts/device/geolocation' },
              { text: '传感器与交互输入', link: '/parts/device/sensors' },
              { text: '剪贴板', link: '/parts/device/clipboard' },
              { text: '屏幕与电源', link: '/parts/device/screen-power' },
              { text: '连接外部硬件', link: '/parts/device/peripherals' },
              { text: '系统集成', link: '/parts/device/integration' }
            ]
          },
          {
            text: '浏览器内建 AI',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/ai/' },
              { text: '语言模型与推理', link: '/parts/ai/language-model' },
              { text: '任务型模型接口', link: '/parts/ai/task-models' }
            ]
          }
        ]
      },
      {
        text: '安全与观测',
        collapsed: false,
        items: [
          {
            text: '密码学与身份',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/crypto/' },
              { text: 'Web Crypto', link: '/parts/crypto/webcrypto' },
              { text: '身份与凭据', link: '/parts/crypto/identity' }
            ]
          },
          {
            text: '安全模型',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/security/' },
              { text: 'Trusted Types', link: '/parts/security/trusted-types' },
              { text: '本地与内网访问', link: '/parts/security/lna' },
              { text: '广告与隐私', link: '/parts/security/privacy' }
            ]
          },
          {
            text: '性能与观察',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/performance/' },
              { text: '渲染时机与调度', link: '/parts/performance/render-scheduling' },
              { text: '页面生命周期与 BFCache', link: '/parts/performance/lifecycle-bfcache' },
              { text: '性能时间轴与计时', link: '/parts/performance/timeline' },
              { text: '导航与资源计时', link: '/parts/performance/navigation-resource' },
              { text: '加载提速：Hints 与预渲染', link: '/parts/performance/loading-hints' },
              { text: '核心体验指标', link: '/parts/performance/web-vitals' }
            ]
          }
        ]
      },
      {
        text: '平台扩展',
        collapsed: false,
        items: [
          {
            text: '服务端与运行时',
            collapsed: false,
            items: [
              { text: '概览', link: '/parts/server/' },
              { text: '运行时系统能力', link: '/parts/server/runtime-apis' }
            ]
          }
        ]
      }
    ]
  }
})

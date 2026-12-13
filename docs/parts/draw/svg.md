---
tier: T1
---

# SVG

位图和早期 HTML 很难又清晰又交互地画一个可缩放的图标或图表：放大就糊，改了尺寸要重画，点某个部件还得算坐标。**SVG**（W3C，1999 年起，2001 年 SVG 1.0）用 XML 把图形描述成**矢量元素**——每个 `<path>`、`<circle>` 都是一个真实 DOM 节点，能被 CSS 选、被 JS 监听、被放大镜无损缩放，也能挂 ARIA 无障碍标签。它是浏览器里"结构还在、又能画矢量图"的那条路。

**今天你通常会在这些地方用到它：**

- **图标与插画**：无损缩放、随主题换色、可直接内联。
- **数据图表**：柱状、折线、地图轮廓，每根条都能单独绑事件。
- **地图矢量要素**：行政区边界、路径、少量标注。
- **品牌 logo / 徽标**：一套坐标到处清晰复用。
- **可交互示意图 / 流程节点**：节点数量适中、需要点选。

## 主要接口

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 根视口 | `SVGSVGElement`、`viewBox`、`preserveAspectRatio` | 定义用户坐标系与缩放映射 |
| 图形元素 | `<path>`、`<rect>`、`<circle>`、`<text>`、`<image>` | 描述具体形状与内容 |
| DOM 接口 | `SVGElement`、`SVGGraphicsElement`、`SVGGeometryElement`、`SVGPathElement` | 以 DOM 节点操作图形 |
| 坐标与变换 | `transform`、`getScreenCTM()`、`getCTM()`、`DOMPoint`、`DOMMatrix` | 屏幕↔用户坐标换算、平移缩放旋转 |
| 几何测量 | `getBBox()`、`getTotalLength()`、`getPointAtLength()`、`isPointInFill()` | 取包围盒、沿路径取点、命中判断 |
| 资源复用 | `<defs>`、`<symbol>`、`<use>`、渐变、`<pattern>`、裁剪、遮罩 | 复用图形、做填充与裁切 |
| 交互 | DOM/Pointer Events、`pointer-events` 属性 | 对单个图形挂事件 |

> 完整接口见 [MDN SVG](https://developer.mozilla.org/zh-CN/docs/Web/SVG)。

## 宿主作用域

- **Window**：可用，且图形就是 DOM 节点。
- **Worker**：**不可用**——SVG 依赖 DOM，Worker 里没有文档树。可在 Worker 里用字符串生成 SVG 文本再交给主线程解析。
- **服务端运行时**：本身不提供；SSR 只是把 SVG 当标记文本渲染，Node 端操作 SVG 多用三方库。

## 异步与取消

同文档 DOM 一样是**同步**操作节点；`<use>`、`<image>`、外部引用和字体是异步加载资源。没有专门的取消语义，动画可交给 Web Animations 或 CSS。

## 安全与权限边界

- **不需要安全上下文**。
- **不可信的 SVG 要净化**：SVG 可内嵌 `<script>`、事件属性、外链，直接注入用户提供的 SVG 等于开放 XSS 面——渲染前清洗。
- 内联 SVG 引用的外部图片/字体仍受 **CORS / 同源** 限制。

## 生命周期与资源释放

图形即 DOM 节点：内存、样式计算与重排成本随节点数增长。**几千个以上**节点时创建、布局、事件处理会明显变慢，此时把大量静态内容交给 Canvas/WebGL，只留少量高交互元素用 SVG。释放靠从文档中移除节点；`<use>` 复用 `<defs>` 可减少重复。

## 选型边界与兼容性

- **要独立 DOM 节点 / 事件 / 无障碍 / 无损缩放，元素不算多**：SVG。
- **海量图元、逐像素、高频重绘**：[Canvas 2D](/parts/draw/canvas)。
- **GPU 大规模 / 三维**：[WebGL](/parts/draw/webgl)。
- **兼容性**：现代浏览器一致支持（IE 早期版本有缺口，可忽略）。

## 生态与常见上层库

以下为封装 SVG/Canvas 绘制的**非标准上层库、不占独立正文页**：

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| D3.js | 数据驱动地绑定数据到 SVG/DOM，做比例尺、轴、地理投影 | 自定义、交互式数据可视化与图表 |
| Snap.svg / SVG.js | 轻量 SVG DOM 操作、动画、路径工具 | 直接对 SVG 元素编程、做矢量交互小工具 |
| Leaflet（SVG 渲染器） | 默认用 SVG 渲染矢量图层/标记 | 轻量地图中以矢量轮廓、点位为主的场景 |

> 地理数据（GeoJSON）到 SVG 通常要先做投影再转 `path` 字符串；这层投影与避让需你在应用或地图库里处理。

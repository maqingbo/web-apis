---
tier: T2
---

# WebGL

WebGL 是浏览器提供的 GPU 绘制接口，把大量顶点、像素和图像数据交给显卡处理，适合动画、数据可视化、图像特效、粒子、三维模型和 CAD。

它和 Canvas 2D 的根本区别不是"二维 / 三维"，而是**抽象层次**：Canvas 2D 给你路径、矩形、文字等现成命令；WebGL 更接近显卡，只给你顶点、纹理、着色器和绘制命令——圆形、文字、材质、光照、模型、相机全要你在上料前自己组织出来。于是它能扛更大规模、更高频的绘制，但概念面广、状态繁多、出错往往只表现为"画布空白"。这正是它值得单开专题的原因。本文讲机制与边界，不讲逐方法用法——后者看 [MDN](https://developer.mozilla.org/zh-CN/docs/Web/API/WebGL_API)。示例语境以 WebGL 2 为主，思路多数同样适用于 WebGL 1。

> **类比**：把 WebGL 想成**一条可编程的图形流水线（工厂装配线）**。顶点数据从一端上料（Buffer、Texture），经过两道**你亲手写死的工位**——顶点着色器定位置、片元着色器定颜色——中间的光栅化、深度、模板、混合是固定的质检关卡，另一端出来就是像素。注意：流水线只认顶点和像素，**不认"圆 / 相机 / 灯光 / 模型"**，这些抽象要你在上料之前用矩阵和着色器搭好；而且数据基本单向流动，往回读像素代价很高。

## 一、能力地图（继承 T1）

### 定位与替代

要自己掌控顶点、纹理、着色器和显存布局，或别的 API 扛不住规模/频率时选它。它替代不了"少量图形 + 文字 + DOM 交互"（用 SVG / Canvas 2D），也不自带场景图 / 相机 / 材质（那是 Three.js 等库的分内事）。完整取舍见 §四。

### 主要接口速查表

| 领域 | 接口与方法 | 用来干什么 |
| --- | --- | --- |
| 上下文 | `canvas.getContext('webgl2')`、`getContextAttributes()` | 取得 GPU 绘制入口、查询实际生效能力 |
| 着色器与程序 | `createShader()`、`compileShader()`、`linkProgram()`、`useProgram()` | 编译两段着色器、链接成一套绘制规则 |
| 顶点数据 | `createBuffer()`、`bufferData()`、`vertexAttribPointer()`、`createVertexArray()` | 把顶点/索引送进 GPU，用 VAO 缓存布局 |
| 绘制 | `drawArrays()`、`drawElements()`、`drawElementsInstanced()` | 以基本图元提交一次 draw call |
| 公共参数 | `getUniformLocation()`、`uniform*()`、Uniform Buffer Object | 传一次绘制内相同的数据（矩阵、颜色、时间） |
| 纹理与采样 | `createTexture()`、`texImage2D()`、`texParameteri()`、`createSampler()` | 上传图像/数据供着色器读，控制过滤与环绕 |
| 逐像素状态 | `enable()`/`disable()`、`depthFunc()`、`cullFace()`、`blendFunc()`、`stencilFunc()` | 开关深度/剔除/混合/模板等流水线阶段 |
| 离屏与读回 | `createFramebuffer()`、`checkFramebufferStatus()`、`readPixels()` | 把结果画进纹理/Renderbuffer 供后续阶段用 |
| 能力与错误 | `getParameter()`、`getExtension()`、`getError()`、`webglcontextlost` | 查限制与扩展、捕获错误、处理设备丢失 |

### 宿主作用域

- **Window**：可用，上下文来自 DOM `<canvas>`。
- **Worker**：可通过 [OffscreenCanvas](/parts/draw/offscreenCanvas) 建 WebGL/WebGL2 上下文（见 §六）。
- **服务端运行时**：本体不提供，Node/Deno 靠 `headless-gl` 等三方绑定。

### 异步与取消

绘制命令**同步入队、GPU 异步执行**，调用返回不等于画完。`readPixels()`、`fenceSync()` 会强制 CPU 等 GPU，是典型同步阻塞点。**没有 `AbortSignal`**：动画靠 `requestAnimationFrame()` 驱动、停止即不再请求帧；"中断"靠设备切换或上下文丢失。

### 安全与权限边界

**不要求安全上下文**，普通 HTTP 可用。但跨源图片/视频上传为纹理受 **CORS** 约束——资源无正确跨域响应时，纹理上传、像素读取、Canvas 导出会失败（见 §五）。不要试图在前端绕过服务器跨域策略。

### 生命周期与资源释放

GPU 重置、设备切换、驱动问题、资源压力都会触发**上下文丢失**，此前所有 Program/Buffer/Texture/Framebuffer 失效，必须能整段重建。资源不因 JS 变量置空而自动回收，确定不再用时要显式 `delete*`（§六）。

### 选型与兼容性

WebGL 2（OpenGL ES 3.0）是现代默认，明显偏旧环境才退 WebGL 1。"支持 WebGL 2" ≠ "所有 GPU 特性一致"：浮点纹理、压缩格式、最大纹理尺寸、MSAA 仍需 `getParameter()` 查询。主流浏览器普遍支持，但应准备 WebGL 1 / Canvas 2D 降级或"不支持"提示。

## 二、心智模型与底层机制

抓住"数据怎么在流水线里流、抽象边界在哪"，下面的接口就不是要死记的名称，而是自然落位。

**一次绘制沿流水线推进**：上料（备好顶点/索引 Buffer、纹理）→ 顶点着色器工位（每个顶点跑一次，算出裁剪空间位置）→ 图元装配与光栅化（把三角形铺成候选像素）→ 片元着色器工位（每个候选像素算颜色）→ 逐像素质检关卡（裁剪 → 模板 → 深度 → 混合）→ 写入颜色缓冲。你写的只是**两道可编程工位**，其余阶段由固定状态机开关控制——这正是 §三 里 depth/cull/blend/stencil 那些 `enable()` 的由来。

**GPU 没有"对象"概念。** 流水线只搬顶点、只出像素，不认识业务图形。所以圆、文字、线段加粗都没有现成命令（要么用三角形逼近，要么在片元里裁）；一次 draw call 就是一次"上料 + 走线"，**大量对象 → 大量 draw call** 才是性能主敌（§六），于是有了实例化；数据基本单向，读回像素很贵。

**坐标也是一条链**，不是 GPU 自带。顶点着色器里那行：

```glsl
gl_Position = projection * view * model * vec4(a_position, 1.0)
```

就是 `模型空间 → 世界空间 → 观察空间 → 裁剪空间 → 屏幕空间` 这条链的实现。所谓"相机"并不存在，只是你把观察矩阵算出来的说法。

**和相邻 API 的机制分界。** 用 Three.js 时这些抽象被替你做好了，回到裸 WebGL 缺的正是这层：

| Three.js 概念 | Three.js 帮你做的事 | WebGL 中需要自己处理什么 |
| --- | --- | --- |
| `Scene` | 管理对象层级和遍历 | 自己维护对象列表、绘制顺序和可见性 |
| `Camera` | 生成观察、投影矩阵 | 自己选择投影并计算矩阵 |
| `Mesh` | 组合几何体与材质 | 自己绑定 VAO、Buffer 和 Program |
| `BufferGeometry` | 管理顶点属性和索引 | 自己设计顶点格式并上传数据 |
| `Material` | 提供着色器和渲染参数 | 自己编写 GLSL、设置 Uniform 和状态 |
| `Light` | 计算光照参数或生成光照结构 | 自己把光源信息传给着色器并实现光照 |
| `WebGLRenderer` | 管理状态、排序和绘制 | 自己组织每次 draw call |
| `OrbitControls` | 处理指针并更新相机 | 自己监听事件、计算旋转和平移 |

**为什么没有内置 Light。** 光照不是一条固定硬件命令，而是一整套可以有多种实现的数学模型（Lambert、Phong、PBR、卡通）。流水线只提供可编程工位，不规定"灯光是什么"。所谓漫反射就是片元里的一行数学：

```glsl
float diffuse = max(dot(normal, lightDirection), 0.0);
```

应用把灯的位置/方向/颜色/强度作为 Uniform 传进来。反过来，没灯不等于黑屏——片元直接输出颜色、自发光、纯色或采样纹理时，本就不需要 Light。

**为什么没有内置 Mesh。** Mesh 是业务层组合：几何描述"形状"、材质描述"怎么画"。在流水线里几何对应 Buffer/VAO、材质对应 Program + Texture + 一组状态；把两者拼成对象、维护层级、决定绘制顺序，全是装配线之外、由应用或库负责的活。

> 学每个对象时问自己三件事：它解决什么问题？它改了流水线哪一段？不用它最简单的替代是什么？比背接口名更容易形成可迁移的理解。

## 三、关键机制逐段拆解

只讲"为什么这样设计、边界在哪、不懂会用错"的机制点；具体签名看 MDN。

### 上下文参数是取舍，不是装饰

`getContext('webgl2', {...})` 的选项在开线前就决定这条产线长什么样，多数定了不易改：`alpha`（要不要透明背景）、`antialias`（默认帧缓冲抗锯齿，改善边缘但更贵）、`depth`/`stencil`（要不要建对应缓冲，纯 2D 自己排序可省）、`premultipliedAlpha`（须与图片预乘策略一致，否则透明边缘发黑/发白）、`preserveDrawingBuffer`（只为绘制后立即截图时考虑，长期开有开销）、`powerPreference`、`failIfMajorPerformanceCaveat`（宁可降级也不接受软件渲染时用）。浏览器不一定全接受，建好后用 `getContextAttributes()` 看实际值。只导出当前画面的话，绘制后立即 `toBlob()`、或画进自己的离屏纹理，通常比常开 `preserveDrawingBuffer` 更好。

### Canvas 尺寸、DPR 与 viewport / scissor

**CSS 尺寸和内部绘制尺寸是两回事**：CSS 只管显示多大，`canvas.width/height` 才决定真正参与光栅化的像素数。只设 CSS 尺寸会把默认 `300×150` 缓冲拉伸导致模糊；正确做法是按设备像素比同步内部尺寸，**并在每次改 `canvas.width/height` 后重设 `viewport()`——viewport 默认不跟随画布尺寸变化**。`viewport()` 决定结果写入哪块区域（做分屏/画中画时先设一块画一台相机、再设另一块），`scissor()` 限制实际允许写入的矩形（只重画一小块时用）；普通矩形裁剪 `scissor()` 比 Stencil 简单，任意形状遮罩才用 Stencil。

### 两段着色器，与"先编译再链接"

顶点着色器决定每个顶点落在哪、片元决定每个像素什么颜色。**拆开**是因为同一套顶点可用不同方式着色、同一套着色算法可复用到不同几何体，且让 GPU 能并行处理大量顶点与像素——即 §二 的"两道工位"。着色器要先编译、再链接成 Program（一套"顶点规则 + 像素规则"）。关键机制点：Program 应在初始化时**编译一次并缓存、按材质复用**，别每帧创建；`#version 300 es` 是 WebGL 2 语法，WebGL 1 写法不同、源码不能直接复用；开发阶段务必取 `getShaderInfoLog()`/`getProgramInfoLog()`，否则一个拼写错误往往只表现为"画布空白"。

### Buffer 与 Attribute：从 CPU 上料到 GPU

JS 数组在 CPU 内存，GPU 用不了，得拷进 `WebGLBuffer`。`bufferData()` 末尾的 `STATIC_DRAW`/`DYNAMIC_DRAW`/`STREAM_DRAW` 是**使用提示不是强制命令**，帮浏览器按更新频率决定存放策略；只改一小段用 `bufferSubData()`，别整块重传。Attribute 的 `vertexAttribPointer()` 本质是**告诉 GPU 怎么解读 Buffer 里那串数字**（每顶点几个分量、类型、stride、offset），它的 location 要和着色器的 `layout(location=…)` 对上。交错存储（位置+颜色放一起）需要正确设 stride/offset，这是"数据颠倒/错色/错位"的常见来源；分开存储更简单但绑得更多。

### VAO：缓存顶点布局

`WebGLVertexArrayObject` 记住一组 Attribute 的启用状态、读取方式及关联 Buffer，解决"每次绘制前重绑一堆顶点输入"。每种顶点格式建一个、初始化配一次、绘制时只绑它。WebGL 1 需 `OES_vertex_array_object` 扩展，WebGL 2 是核心功能。

### 图元与 draw call

流水线只理解基本图元，不理解业务对象：

| 图元 | 用途 | 注意事项 |
| --- | --- | --- |
| `POINTS` | 粒子、散点 | 大小形状通常在着色器控制 |
| `LINES` / `LINE_STRIP` / `LINE_LOOP` | 独立线段 / 连续折线 / 闭合轮廓 | 每两点一线 / 相邻自动连 / 首尾连 |
| `TRIANGLES` | 网格、矩形、模型 | 最通用、最稳定 |
| `TRIANGLE_STRIP` / `TRIANGLE_FAN` | 连续共享边 / 扇形 | 组织更严格；复杂多边形别盲目用 |

复杂多边形通常要先三角剖分。`lineWidth`、圆角、虚线别全指望——设备对宽线支持不一，项目常把线段扩成三角形来画。

### Uniform、Attribute 与 UBO 的分工

**Attribute 管"每个顶点不同"，Uniform 管"一次绘制内整体相同"**（矩阵、颜色、透明度、时间、纹理单元号、光源参数等）。同一 Program 反复用时缓存 location、别每帧查名字。当很多 Program 共享相机矩阵、光照参数时，WebGL 2 的 Uniform Buffer Object 把一组 Uniform 组织起来批量更新；小项目用普通 Uniform 更简单，参数多/Program 多/更新频繁才值得上 UBO。

### 矩阵、投影与视锥裁剪面

投影两种：**透视**（近大远小，适合三维展示、第一人称）与**正交**（不随远近变尺寸，适合 CAD、编辑器、二维图表、精确对齐）。"相机"只是观察矩阵的别名（§二）。**视锥**决定哪些内容被保留，近、远裁剪面相差过大 → 深度缓冲可用精度下降 → 表面闪烁；调整原则是让近裁剪面尽量远、远裁剪面尽量近。

### Varying 与插值

顶点到片元之间用 `out`/`in` 传数据，三角形内部的值会**自动在顶点间插值**（红绿蓝三角内部呈渐变）——这是颜色、纹理坐标、法线从顶点走到像素的方式。不希望插值（整数 ID、离散数据）时用 `flat` 限定符，否则会得到错误的中间值。

### Texture、采样与像素上传参数

纹理是 GPU 能读的一张图像或数据表，用途不止贴图：图集减少状态切换、把上阶段结果喂给下阶段、存高度/法线/粗糙度/查找表等非颜色数据、用图替代逐像素计算。几个易错的机制边界：

| 参数 | 作用 |
| --- | --- |
| 放大/缩小过滤 | 像素画、ID 纹理用 `NEAREST`；普通图用 `LINEAR`；远处缩小建议 mipmap 减闪烁 |
| 环绕方式 | 平铺材质 `REPEAT`；图标/非平铺 `CLAMP_TO_EDGE`（用 `REPEAT` 或 mipmap 要满足尺寸/格式限制） |
| `UNPACK_FLIP_Y_WEBGL` | DOM 图片与纹理坐标 y 方向常相反，统一翻转或统一调坐标，别各用一套 |
| `UNPACK_PREMULTIPLY_ALPHA_WEBGL` | 需与 `premultipliedAlpha`、`blendFunc` 一致，否则透明边缘发黑/发白 |
| `UNPACK_ALIGNMENT` | 非 4 字节对齐数据（如单通道）要显式设，否则上传出错 |

**颜色纹理 vs 数据纹理**：照片按 sRGB 处理，高度/法线/ID 等要按数值读取、**不能当颜色做色彩转换**。Sampler（WebGL 2）把过滤/环绕规则与纹理本身分开，同一张图在不同绘制里要不同采样时才有价值；规则简单时直接设 Texture 参数即可。

### 深度、剔除、混合、模板：逐像素阶段的取舍

- **深度测试**：GPU 不自动懂前后遮挡，开 `DEPTH_TEST` 后新片元按 `depthFunc` 比深度才覆盖。透明物体不能只靠深度测试——通常**先画不透明、再按远到近画透明**，并按需 `depthMask(false)` 关写入。
- **背面剔除**：封闭模型背面不可见，可 `CULL_FACE` 少画一半；前提是绕序一致，模型"半边消失"多是绕序/坐标系/`frontFace` 不一致；双面薄片、草叶、部分粒子不适合剔背面。
- **混合（Blend）**：`SRC_ALPHA, ONE_MINUS_SRC_ALPHA` 适合非预乘，`ONE, ONE_MINUS_SRC_ALPHA` 适合预乘——**混用预乘与非预乘是透明光晕的常见根因**。混合顺序影响结果、透明覆盖越大越贵。
- **模板（Stencil）**：每像素旁的整数标记，做"只在形状内画/只画轮廓/局部遮罩"；矩形裁剪用 `scissor` 更简单。
- **polygonOffset**：两个几乎重合的面抢同一深度产生 z-fighting（叠线框/高亮/贴花），可轻微偏移——但别当万能药，优先避免重合几何或收紧近远裁剪面，过大偏移反造成新遮挡错误。

### Framebuffer 与拾取

默认画进 Canvas 默认帧缓冲；想把结果留给下一步（阴影、反射、后期处理、多阶段合成、读对象 ID 做拾取），就自建 Framebuffer 接纹理/Renderbuffer。**建好必须查 `checkFramebufferStatus()`**——"画不出/黑屏"常是帧缓冲不完整而非着色器问题。Renderbuffer 适合只被 GPU 用、不采样的深度/模板/MSAA 附件；颜色纹理适合后续读取。

### 渲染循环与按需渲染

静态内容别每帧重画。持续动画才走 `requestAnimationFrame` 循环，且时间参数只用于算进度——**别假设每帧固定 16ms**，要处理页面进后台后的时间跳跃；只在用户操作/数据变化时才变的可改**按需渲染**（状态变了画一次、空闲停循环），省 CPU/GPU/电量。

### 实例化与批处理

`POINTS` 适合粒子/点云，但形状受实现限制——要圆形/图标/面向相机的点，通常画一个小四边形在片元里裁。许多对象共享同一几何体和 Program、只是位置/颜色/旋转/尺寸不同时，用**实例化**一次画完，解决"别为每个相似对象单独发一次 draw call"。它最适合大量重复形状，不适合每对象材质/顶点结构都不同的情况。

## 四、决策与选型

### 该不该用 WebGL

- **适合**：几千到几十万个点/粒子/实例；持续变化的动画/模拟/实时数据；三维、透视、深度遮挡、自定义光照；对图片/视频/大量像素并行处理；要自己掌控上传、绘制与显存。
- **不必一开始就**：图形不多但文字/无障碍/DOM 交互重要；只需少量图标、图表或简单 2D；团队更关心快速实现而非掌控底层。这些用 SVG / Canvas 2D；要尽快搭常见三维场景就直接用 Three.js 类库（§六生态），但仍受 WebGL 底层限制。

### WebGL 1 vs WebGL 2

新项目一般优先 WebGL 2（OpenGL ES 3.0）：

| 能力 | WebGL 1 | WebGL 2 |
| --- | --- | --- |
| 着色器语法 | GLSL ES 1.00 | GLSL ES 3.00 |
| VAO | 依赖扩展 | 原生 |
| 实例化 | 依赖扩展 | 原生 |
| 3D/整数纹理 | 有限/依赖扩展 | 原生 |
| 多渲染目标 | 依赖扩展 | 支持更好 |
| 采样器、Uniform Buffer | 不支持 | 支持 |

兼容 WebGL 1 **不是把 `webgl2` 改 `webgl` 那么简单**：两代着色器声明、输入输出语法、VAO、实例化接口都可能需要不同实现，最好在初始化阶段就明确能力分支。

### WebGL / Three.js / WebGPU / Canvas 之间

| 场景 | 选择 | 理由 |
| --- | --- | --- |
| 要掌控 Buffer/Texture/着色器/绘制顺序/显存布局 | WebGL | 底层控制 + 最大兼容 |
| 要场景图、相机、材质、模型加载、控制器 | Three.js 等库 | 减少大量基础代码 |
| 要计算着色器、更现代 GPU 资源模型且接受新兼容性 | [WebGPU](/parts/draw/webGPU) | 面向现代 GPU 与通用计算 |
| 重点是文字、DOM 交互、少量二维图形 | SVG / [Canvas 2D](/parts/draw/canvas) | 现成命令、可访问性好 |

Three.js 不是 WebGL 的"升级版"，WebGPU 也不是 WebGL 的简单替换；按数据规模、交互方式、兼容性和团队经验选。

## 五、常见陷阱与排错

- **画布空白**（按序查，比盲目改着色器快）：上下文是否建成功 → Canvas 内部宽高是否 > 0 → viewport 是否跟尺寸更新 → 着色器编译/Program 链接是否成功 → Program/VAO/Buffer 是否在绘制前绑定 → Attribute location/stride/offset 与顶点数是否匹配 → 顶点是否落在可见范围 → 深度/剔除/Stencil/混合是否把结果滤掉。调试期可查 `getError()`，但别每帧每调用后都查（增开销、掩真问题）。
- **透明边缘发黑/发白**：确认图片是否预乘 Alpha，再让 `premultipliedAlpha`、`UNPACK_PREMULTIPLY_ALPHA_WEBGL`、`blendFunc` 三者一致——混用预乘/非预乘是常见根因。
- **图像上下颠倒**：DOM 图片与纹理坐标 y 方向相反，统一 `UNPACK_FLIP_Y_WEBGL` 或统一调坐标，别各用一套。
- **三维表面闪烁**：先查重合表面（z-fighting），再查近/远裁剪面与深度格式，最后才用 `polygonOffset`，且别当通用修复。
- **纹理黑色/不完整**：查是否加载完成、尺寸/格式是否匹配、纹理参数是否允许当前尺寸、跨域响应是否正确、Framebuffer 是否过完整性检查——多为上传/配置问题而非着色器。
- **跨域纹理失败**：跨源图片/视频/Canvas 上传为纹理需资源返回允许当前页的 CORS 头，并在发起请求前设 `image.crossOrigin = 'anonymous'`；否则上传、像素读取、导出失败。别用前端绕服务器跨域策略。
- **上下文丢失**：GPU 重置/设备切换/驱动问题/资源压力都可能触发，此前所有 GPU 对象失效。要点是**监听 `webglcontextlost`（`preventDefault` + 停渲染）与 `webglcontextrestored`，把初始化函数写成可幂等执行多份、CPU 侧保留源数据以便重建**，而不是只在首次加载有效。

## 六、性能与资源专项

### 先找瓶颈，再调参数

瓶颈可能在 JS、draw call 数量、顶点处理、片元填充、纹理上传或显存——减顶点不一定救状态切换过多，降分辨率不一定救 Program 切换过多。按序判断：① draw call 太多→合并相同 Program/纹理/状态或实例化；② 状态切换太多→按 Program/Texture/Blend/深度排序；③ 上传太多→复用 Buffer、`bufferSubData` 只改变化段；④ 顶点太重→剔除不可见、简化几何、精简属性格式；⑤ 片元太重→减过度绘制、简化片元着色器、控制透明面积；⑥ 像素太多→限制 DPR、缩小离屏缓冲；⑦ 同步等待太多→慎用 `readPixels`、频繁查状态、大范围 CPU/GPU 往返。**参数不是越高越好**（antialias、DPR、平滑过滤、近/远裁剪面间距、透明覆盖、preserveDrawingBuffer 都有代价）。用浏览器性能面板和 GPU 调试工具实测，别按对象数量猜。

### 资源释放与线程

确定不再用就显式 `deleteBuffer/Texture/Framebuffer/Renderbuffer/VertexArray/Program`——**从 JS 删引用不等于显存立即回收**，SPA 反复挂载/卸载渲染组件时尤要主动释放，并处理上下文丢失重建。主线程被绘制/计算明显饿死时，可把 Canvas 转成 OffscreenCanvas 在 Worker 里建 WebGL 上下文；但它不会自动让 GPU 更快、也不消除数据传输成本，事件/尺寸/加载/错误都要靠消息协议设计。

## 生态与常见上层库

大多数三维需求不必裸写 WebGL。下面库封装 WebGL 的 Buffer/纹理/着色器/绘制流程，属**非标准上层库、不占独立正文页**：

| 库 | 定位 / 特点 | 何时选它 |
| --- | --- | --- |
| Three.js | 最通用的 WebGL 场景图：相机、材质、灯光、模型加载、控制器 | 快速搭常见三维场景、模型展示、互动 3D |
| Babylon.js | 引擎化工具链，内置物理、音频、Inspector、WebXR | 需要开箱即用的引擎级功能与调试 |
| deck.gl | 面向大规模数据的 WebGL 图层（含地理可视化） | 百万级点/线/面、地图数据可视化 |
| regl | 无状态、声明式的轻量 WebGL 封装 | 想要细粒度控制又不想手写样板 GL 状态 |

> 用库不消除 WebGL 的 draw call、纹理尺寸、透明排序、浮点精度与上下文丢失等底层限制；遇到这些仍需回到 §二、§五、§六 排查。

## 延伸阅读

- [MDN：WebGL API](https://developer.mozilla.org/zh-CN/docs/Web/API/WebGL_API)
- [WebGL 2 Fundamentals](https://webgl2fundamentals.org/)
- [WebGL 2.0 Specification](https://registry.khronos.org/webgl/specs/latest/2.0/)
- [MDN：WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)

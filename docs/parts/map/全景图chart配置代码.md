测试地址：https://echarts.apache.org/examples/zh/editor.html?c=sankey-simple

## 配置代码

> 结构对应 `docs/parts/map/README.md` 的 **13 分组**：基础与数据模型 / 文档与界面 / 网络与数据传输 / 数据存储与缓存 / 图形与渲染 / 音视频与语音 / 并发·后台与推送 / 设备与传感器 / 浏览器内建 AI / 密码学与身份 / 安全模型 / 性能与观察 / 服务端与运行时。
> 相对旧图的调整：平台基础 + 二进制数据与文件流 → 合并为「基础与数据模型」；安全、鉴权与权限 → 拆成「密码学与身份」+「安全模型」；独立的「实时通信与双工传输」列去掉（WebRTC 媒体侧并入音视频与语音、连接侧并入网络与数据传输）；新增「浏览器内建 AI」。
> 第 3 列不再用 01–13 编号锁定顺序，并开启 `layoutIterations` 自动排布以减少连线交叉；分类上下顺序不固定。
> 流量值为按 API 族数的近似权重，非精确统计；跨端标签为学习用粗粒度口径。

```js
option = {
  title: {
    text: 'Web API 分类整理全景图',
    subtext: '规范状态 → 标准组织/来源 → 13 大分类 → 跨端兼容属性 → 运行宿主环境',
    left: 'center',
    top: 10
  },
  tooltip: {
    trigger: 'item',
    triggerOn: 'mousemove',
    formatter: function (params) {
      // 悬停提示框里把换行符替换回空格，显示更美观
      const cleanName = params.name.replace('\n', ' ');
      if (params.dataType === 'edge') {
        const src = params.data.source.replace('\n', ' ');
        const tgt = params.data.target.replace('\n', ' ');
        return `${src} ➔ ${tgt}<br/>关联权重 / API 数量：<b>${params.data.value}</b>`;
      }
      return `<b>${cleanName}</b>`;
    }
  },
  series: [
    {
      type: 'sankey',
      // 不设 layout:'none'、layoutIterations 调大 → 由 ECharts 自动排布以减少交叉
      layoutIterations: 64,
      top: 75,
      bottom: 30,
      left: 20,
      right: 250, // 给最右侧两行宿主标签留足空间，避免被裁切
      nodeWidth: 16,
      nodeGap: 11,
      draggable: true,
      emphasis: {
        focus: 'adjacency'
      },
      data: [
        // ================= 第 1 列：规范状态 =================
        { name: '正式 Web / 协议标准', itemStyle: { color: '#2ecc71' } },
        { name: '非标准 / 实验提案 / 厂商扩展', itemStyle: { color: '#f39c12' } },

        // ================= 第 2 列：8 个标准组织与来源 =================
        { name: 'W3C (正式推荐与候选标准)', itemStyle: { color: '#2980b9' } },
        { name: 'Khronos Group (底层图形标准)', itemStyle: { color: '#8e44ad' } },
        { name: 'WHATWG (Living Standards)', itemStyle: { color: '#27ae60' } },
        { name: 'IETF (底层网络传输协议)', itemStyle: { color: '#16a085' } },
        { name: 'Ecma TC39 (ECMAScript 语言内建)', itemStyle: { color: '#d81b60' } },
        { name: 'Ecma TC55 (WinterTC 服务端标准)', itemStyle: { color: '#c0392b' } },
        { name: 'WICG (Web 新能力孵化器)', itemStyle: { color: '#e67e22' } },
        { name: '浏览器 / 运行时厂商扩展 (事实标准)', itemStyle: { color: '#d35400' } },

        // ================= 第 3 列：13 大分类（不编号，顺序由自动排布决定） =================
        { name: '基础与数据模型', itemStyle: { color: '#5470c6' } },
        { name: '文档与界面', itemStyle: { color: '#91cc75' } },
        { name: '网络与数据传输', itemStyle: { color: '#fac858' } },
        { name: '数据存储与缓存', itemStyle: { color: '#73c0de' } },
        { name: '图形与渲染', itemStyle: { color: '#3ba272' } },
        { name: '音视频与语音', itemStyle: { color: '#fc8452' } },
        { name: '并发·后台与推送', itemStyle: { color: '#ea7ccc' } },
        { name: '设备与传感器', itemStyle: { color: '#ffdb5c' } },
        { name: '浏览器内建 AI', itemStyle: { color: '#b37feb' } },
        { name: '密码学与身份', itemStyle: { color: '#9a60b4' } },
        { name: '安全模型', itemStyle: { color: '#ff9f7f' } },
        { name: '性能与观察', itemStyle: { color: '#5c7bd9' } },
        { name: '服务端与运行时', itemStyle: { color: '#37a2da' } },

        // ================= 第 4 列：跨端兼容属性 =================
        { name: '仅 PC 浏览器端专属', itemStyle: { color: '#e67e22' } },
        { name: '全端通用 (WinterTC 互操作标准)', itemStyle: { color: '#2ecc71' } },
        { name: '仅服务端运行时专属', itemStyle: { color: '#8e44ad' } },

        // ================= 第 5 列：最终运行宿主环境（已添加 \n 换行） =================
        { name: 'PC 浏览器端\n(Chrome / Safari / Firefox)', itemStyle: { color: '#d35400' } },
        { name: '服务端运行时\n(Node / Bun / Deno / workerd)', itemStyle: { color: '#6c3483' } }
      ],
      links: [
        // -------- 第 1 列 -> 第 2 列（组织与来源，保持不变） --------
        { source: '正式 Web / 协议标准', target: 'W3C (正式推荐与候选标准)', value: 22 },
        { source: '正式 Web / 协议标准', target: 'Khronos Group (底层图形标准)', value: 1 },
        { source: '正式 Web / 协议标准', target: 'WHATWG (Living Standards)', value: 20 },
        { source: '正式 Web / 协议标准', target: 'IETF (底层网络传输协议)', value: 2 },
        { source: '正式 Web / 协议标准', target: 'Ecma TC39 (ECMAScript 语言内建)', value: 3 },
        { source: '正式 Web / 协议标准', target: 'Ecma TC55 (WinterTC 服务端标准)', value: 3 },
        { source: '非标准 / 实验提案 / 厂商扩展', target: 'WICG (Web 新能力孵化器)', value: 5 },
        { source: '非标准 / 实验提案 / 厂商扩展', target: '浏览器 / 运行时厂商扩展 (事实标准)', value: 6 },

        // -------- 第 2 列 -> 第 3 列（来源 → 新 13 分类） --------
        { source: 'W3C (正式推荐与候选标准)', target: '音视频与语音', value: 5 },
        { source: 'W3C (正式推荐与候选标准)', target: '文档与界面', value: 2 },
        { source: 'W3C (正式推荐与候选标准)', target: '数据存储与缓存', value: 3 },
        { source: 'W3C (正式推荐与候选标准)', target: '图形与渲染', value: 2 },
        { source: 'W3C (正式推荐与候选标准)', target: '设备与传感器', value: 3 },
        { source: 'W3C (正式推荐与候选标准)', target: '性能与观察', value: 3 },
        { source: 'W3C (正式推荐与候选标准)', target: '密码学与身份', value: 2 },
        { source: 'W3C (正式推荐与候选标准)', target: '并发·后台与推送', value: 1 },
        { source: 'W3C (正式推荐与候选标准)', target: '安全模型', value: 1 },

        { source: 'Khronos Group (底层图形标准)', target: '图形与渲染', value: 1 },

        { source: 'WHATWG (Living Standards)', target: '基础与数据模型', value: 6 },
        { source: 'WHATWG (Living Standards)', target: '网络与数据传输', value: 4 },
        { source: 'WHATWG (Living Standards)', target: '文档与界面', value: 4 },
        { source: 'WHATWG (Living Standards)', target: '数据存储与缓存', value: 2 },
        { source: 'WHATWG (Living Standards)', target: '图形与渲染', value: 2 },
        { source: 'WHATWG (Living Standards)', target: '并发·后台与推送', value: 2 },

        { source: 'IETF (底层网络传输协议)', target: '网络与数据传输', value: 2 },

        { source: 'Ecma TC39 (ECMAScript 语言内建)', target: '基础与数据模型', value: 3 },

        { source: 'Ecma TC55 (WinterTC 服务端标准)', target: '服务端与运行时', value: 3 },

        { source: 'WICG (Web 新能力孵化器)', target: '设备与传感器', value: 2 },
        { source: 'WICG (Web 新能力孵化器)', target: '网络与数据传输', value: 1 },
        { source: 'WICG (Web 新能力孵化器)', target: '浏览器内建 AI', value: 1 },
        { source: 'WICG (Web 新能力孵化器)', target: '安全模型', value: 1 },

        { source: '浏览器 / 运行时厂商扩展 (事实标准)', target: '浏览器内建 AI', value: 3 },
        { source: '浏览器 / 运行时厂商扩展 (事实标准)', target: '服务端与运行时', value: 2 },
        { source: '浏览器 / 运行时厂商扩展 (事实标准)', target: '设备与传感器', value: 1 },

        // -------- 第 3 列 -> 第 4 列（分类 → 跨端兼容属性） --------
        { source: '基础与数据模型', target: '全端通用 (WinterTC 互操作标准)', value: 8 },
        { source: '基础与数据模型', target: '仅 PC 浏览器端专属', value: 1 },
        { source: '文档与界面', target: '仅 PC 浏览器端专属', value: 6 },
        { source: '网络与数据传输', target: '全端通用 (WinterTC 互操作标准)', value: 5 },
        { source: '网络与数据传输', target: '仅 PC 浏览器端专属', value: 2 },
        { source: '数据存储与缓存', target: '全端通用 (WinterTC 互操作标准)', value: 2 },
        { source: '数据存储与缓存', target: '仅 PC 浏览器端专属', value: 3 },
        { source: '图形与渲染', target: '仅 PC 浏览器端专属', value: 5 },
        { source: '音视频与语音', target: '仅 PC 浏览器端专属', value: 5 },
        { source: '并发·后台与推送', target: '全端通用 (WinterTC 互操作标准)', value: 1 },
        { source: '并发·后台与推送', target: '仅 PC 浏览器端专属', value: 2 },
        { source: '设备与传感器', target: '仅 PC 浏览器端专属', value: 6 },
        { source: '浏览器内建 AI', target: '仅 PC 浏览器端专属', value: 4 },
        { source: '密码学与身份', target: '全端通用 (WinterTC 互操作标准)', value: 1 },
        { source: '密码学与身份', target: '仅 PC 浏览器端专属', value: 1 },
        { source: '安全模型', target: '全端通用 (WinterTC 互操作标准)', value: 1 },
        { source: '安全模型', target: '仅 PC 浏览器端专属', value: 1 },
        { source: '性能与观察', target: '全端通用 (WinterTC 互操作标准)', value: 1 },
        { source: '性能与观察', target: '仅 PC 浏览器端专属', value: 2 },
        { source: '服务端与运行时', target: '仅服务端运行时专属', value: 5 },

        // -------- 第 4 列 -> 第 5 列（跨端 → 宿主；全端同时流入两端，沿用原图约定） --------
        { source: '仅 PC 浏览器端专属', target: 'PC 浏览器端\n(Chrome / Safari / Firefox)', value: 38 },
        { source: '全端通用 (WinterTC 互操作标准)', target: 'PC 浏览器端\n(Chrome / Safari / Firefox)', value: 19 },
        { source: '全端通用 (WinterTC 互操作标准)', target: '服务端运行时\n(Node / Bun / Deno / workerd)', value: 19 },
        { source: '仅服务端运行时专属', target: '服务端运行时\n(Node / Bun / Deno / workerd)', value: 5 }
      ],
      lineStyle: {
        color: 'gradient',
        curveness: 0.5,
        opacity: 0.35
      },
      label: {
        fontSize: 12,
        lineHeight: 16, // 控制两行文字之间的行间距，视觉更舒适
        color: '#222'
      }
    }
  ]
};

```

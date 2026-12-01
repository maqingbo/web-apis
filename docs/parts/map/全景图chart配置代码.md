测试地址：https://echarts.apache.org/examples/zh/editor.html?c=sankey-simple

## 配置代码

```js
option = {
  title: {
    text: 'Web API 分类整理全景图',
    subtext: '规范状态 → 标准组织/来源 → 13大功能分类 → 跨端兼容属性 → 运行宿主环境',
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
      layout: 'none',
      layoutIterations: 0,
      top: 75,
      bottom: 30,
      left: 20,
      right: 185, // 换行后右侧所需宽度大幅减小，画布主体更宽敞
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

        // ================= 第 3 列：13 个功能大类 =================
        { name: '07. 音频与视频', itemStyle: { color: '#fc8452' } },
        { name: '12. 设备能力与硬件交互', itemStyle: { color: '#ffdb5c' } },
        { name: '10. 性能与状态观察', itemStyle: { color: '#5c7bd9' } },
        { name: '11. 安全、鉴权与权限', itemStyle: { color: '#ff9f7f' } },
        { name: '06. 绘制图形与视觉', itemStyle: { color: '#3ba272' } },
        { name: '02. 文档与界面', itemStyle: { color: '#91cc75' } },

        { name: '09. 后台与多线程并发', itemStyle: { color: '#ea7ccc' } },
        { name: '05. 数据存储与缓存', itemStyle: { color: '#73c0de' } },
        { name: '03. 网络与数据传输', itemStyle: { color: '#fac858' } },
        { name: '04. 二进制数据与文件流', itemStyle: { color: '#ee6666' } },
        { name: '08. 实时通信与双工传输', itemStyle: { color: '#9a60b4' } },
        { name: '01. 平台基础', itemStyle: { color: '#5470c6' } },

        { name: '13. 服务端与系统底层', itemStyle: { color: '#37a2da' } },

        // ================= 第 4 列：跨端兼容属性 =================
        { name: '仅 PC 浏览器端专属', itemStyle: { color: '#e67e22' } },
        { name: '全端通用 (WinterTC 互操作标准)', itemStyle: { color: '#2ecc71' } },
        { name: '仅服务端运行时专属', itemStyle: { color: '#8e44ad' } },

        // ================= 第 5 列：最终运行宿主环境（已添加 \n 换行） =================
        { name: 'PC 浏览器端\n(Chrome / Safari / Firefox)', itemStyle: { color: '#d35400' } },
        { name: '服务端运行时\n(Node / Bun / Deno / workerd)', itemStyle: { color: '#6c3483' } }
      ],
      links: [
        // -------- 第 1 列 -> 第 2 列 --------
        { source: '正式 Web / 协议标准', target: 'W3C (正式推荐与候选标准)', value: 22 },
        { source: '正式 Web / 协议标准', target: 'Khronos Group (底层图形标准)', value: 1 },
        { source: '正式 Web / 协议标准', target: 'WHATWG (Living Standards)', value: 20 },
        { source: '正式 Web / 协议标准', target: 'IETF (底层网络传输协议)', value: 2 },
        { source: '正式 Web / 协议标准', target: 'Ecma TC39 (ECMAScript 语言内建)', value: 3 },
        { source: '正式 Web / 协议标准', target: 'Ecma TC55 (WinterTC 服务端标准)', value: 3 },

        { source: '非标准 / 实验提案 / 厂商扩展', target: 'WICG (Web 新能力孵化器)', value: 5 },
        { source: '非标准 / 实验提案 / 厂商扩展', target: '浏览器 / 运行时厂商扩展 (事实标准)', value: 6 },

        // -------- 第 2 列 -> 第 3 列 --------
        { source: 'W3C (正式推荐与候选标准)', target: '07. 音频与视频', value: 4 },
        { source: 'W3C (正式推荐与候选标准)', target: '12. 设备能力与硬件交互', value: 2 },
        { source: 'W3C (正式推荐与候选标准)', target: '10. 性能与状态观察', value: 2 },
        { source: 'W3C (正式推荐与候选标准)', target: '11. 安全、鉴权与权限', value: 3 },
        { source: 'W3C (正式推荐与候选标准)', target: '06. 绘制图形与视觉', value: 3 },
        { source: 'W3C (正式推荐与候选标准)', target: '02. 文档与界面', value: 2 },
        { source: 'W3C (正式推荐与候选标准)', target: '09. 后台与多线程并发', value: 1 },
        { source: 'W3C (正式推荐与候选标准)', target: '05. 数据存储与缓存', value: 2 },
        { source: 'W3C (正式推荐与候选标准)', target: '03. 网络与数据传输', value: 1 },
        { source: 'W3C (正式推荐与候选标准)', target: '04. 二进制数据与文件流', value: 1 },
        { source: 'W3C (正式推荐与候选标准)', target: '08. 实时通信与双工传输', value: 1 },

        { source: 'Khronos Group (底层图形标准)', target: '06. 绘制图形与视觉', value: 1 },

        { source: 'WHATWG (Living Standards)', target: '02. 文档与界面', value: 3 },
        { source: 'WHATWG (Living Standards)', target: '09. 后台与多线程并发', value: 1 },
        { source: 'WHATWG (Living Standards)', target: '05. 数据存储与缓存', value: 1 },
        { source: 'WHATWG (Living Standards)', target: '03. 网络与数据传输', value: 4 },
        { source: 'WHATWG (Living Standards)', target: '04. 二进制数据与文件流', value: 4 },
        { source: 'WHATWG (Living Standards)', target: '08. 实时通信与双工传输', value: 3 },
        { source: 'WHATWG (Living Standards)', target: '01. 平台基础', value: 4 },

        { source: 'IETF (底层网络传输协议)', target: '08. 实时通信与双工传输', value: 2 },

        { source: 'Ecma TC39 (ECMAScript 语言内建)', target: '09. 后台与多线程并发', value: 1 },
        { source: 'Ecma TC39 (ECMAScript 语言内建)', target: '04. 二进制数据与文件流', value: 1 },
        { source: 'Ecma TC39 (ECMAScript 语言内建)', target: '01. 平台基础', value: 1 },

        { source: 'Ecma TC55 (WinterTC 服务端标准)', target: '13. 服务端与系统底层', value: 3 },

        { source: 'WICG (Web 新能力孵化器)', target: '12. 设备能力与硬件交互', value: 2 },
        { source: 'WICG (Web 新能力孵化器)', target: '10. 性能与状态观察', value: 1 },
        { source: 'WICG (Web 新能力孵化器)', target: '05. 数据存储与缓存', value: 1 },
        { source: 'WICG (Web 新能力孵化器)', target: '04. 二进制数据与文件流', value: 1 },

        { source: '浏览器 / 运行时厂商扩展 (事实标准)', target: '02. 文档与界面', value: 1 },
        { source: '浏览器 / 运行时厂商扩展 (事实标准)', target: '05. 数据存储与缓存', value: 1 },
        { source: '浏览器 / 运行时厂商扩展 (事实标准)', target: '13. 服务端与系统底层', value: 4 },

        // -------- 第 3 列 -> 第 4 列 --------
        { source: '07. 音频与视频', target: '仅 PC 浏览器端专属', value: 4 },
        { source: '12. 设备能力与硬件交互', target: '仅 PC 浏览器端专属', value: 4 },
        { source: '10. 性能与状态观察', target: '仅 PC 浏览器端专属', value: 2 },
        { source: '10. 性能与状态观察', target: '全端通用 (WinterTC 互操作标准)', value: 1 },
        { source: '11. 安全、鉴权与权限', target: '仅 PC 浏览器端专属', value: 2 },
        { source: '11. 安全、鉴权与权限', target: '全端通用 (WinterTC 互操作标准)', value: 1 },
        { source: '06. 绘制图形与视觉', target: '仅 PC 浏览器端专属', value: 3 },
        { source: '06. 绘制图形与视觉', target: '全端通用 (WinterTC 互操作标准)', value: 1 },
        { source: '02. 文档与界面', target: '仅 PC 浏览器端专属', value: 6 },

        { source: '09. 后台与多线程并发', target: '仅 PC 浏览器端专属', value: 1 },
        { source: '09. 后台与多线程并发', target: '全端通用 (WinterTC 互操作标准)', value: 2 },
        { source: '05. 数据存储与缓存', target: '仅 PC 浏览器端专属', value: 2 },
        { source: '05. 数据存储与缓存', target: '全端通用 (WinterTC 互操作标准)', value: 2 },
        { source: '05. 数据存储与缓存', target: '仅服务端运行时专属', value: 1 },
        { source: '03. 网络与数据传输', target: '仅 PC 浏览器端专属', value: 2 },
        { source: '03. 网络与数据传输', target: '全端通用 (WinterTC 互操作标准)', value: 3 },
        { source: '04. 二进制数据与文件流', target: '仅 PC 浏览器端专属', value: 2 },
        { source: '04. 二进制数据与文件流', target: '全端通用 (WinterTC 互操作标准)', value: 5 },
        { source: '08. 实时通信与双工传输', target: '全端通用 (WinterTC 互操作标准)', value: 6 },
        { source: '01. 平台基础', target: '全端通用 (WinterTC 互操作标准)', value: 5 },

        { source: '13. 服务端与系统底层', target: '仅服务端运行时专属', value: 7 },

        // -------- 第 4 列 -> 第 5 列（同步使用带 \n 的名称） --------
        { source: '仅 PC 浏览器端专属', target: 'PC 浏览器端\n(Chrome / Safari / Firefox)', value: 28 },
        { source: '全端通用 (WinterTC 互操作标准)', target: 'PC 浏览器端\n(Chrome / Safari / Firefox)', value: 26 },
        { source: '全端通用 (WinterTC 互操作标准)', target: '服务端运行时\n(Node / Bun / Deno / workerd)', value: 26 },
        { source: '仅服务端运行时专属', target: '服务端运行时\n(Node / Bun / Deno / workerd)', value: 8 }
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
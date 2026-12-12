import { defineComponent, h, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { useData, useRoute } from 'vitepress'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import mediumZoom, { type Zoom } from 'medium-zoom'
import Tag from './components/Tag.vue'
import './custom.css'

// 页面档位徽标：读取每篇 frontmatter.tier（'T0' | 'T1' | 'T2'），未标注则不渲染。
const TIER_LABEL: Record<string, string> = {
  T0: 'T0 · 分组总览',
  T1: 'T1 · 能力地图',
  T2: 'T2 · 深度专题'
}

const TierBadge = defineComponent({
  setup() {
    const { frontmatter } = useData()
    return () => {
      const raw = frontmatter.value.tier
      const tier = typeof raw === 'string' ? raw.toUpperCase() : ''
      const label = TIER_LABEL[tier]
      return label
        ? h('div', { class: 'tier-badge-row' }, [h(Tag, { type: tier.toLowerCase() as 't0' | 't1' | 't2', text: label })])
        : null
    }
  }
})

const Layout = defineComponent({
  setup() {
    const route = useRoute()
    let zoom: Zoom | undefined

    const refreshZoom = async () => {
      await nextTick()
      zoom ??= mediumZoom({ background: 'var(--vp-c-bg)' })
      zoom.detach()
      zoom.attach('.vp-doc img')
    }

    onMounted(refreshZoom)
    watch(() => route.path, refreshZoom)
    onBeforeUnmount(() => zoom?.detach())

    return () => h(DefaultTheme.Layout, null, {
      'doc-before': () => h(TierBadge)
    })
  }
})

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    // 全局注册：全站任意 .md 可直接使用 <Tag type="w3c" /> 等，无需逐个 import
    app.component('Tag', Tag)
  }
} satisfies Theme

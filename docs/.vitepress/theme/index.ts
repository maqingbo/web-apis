import { defineComponent, h, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import mediumZoom, { type Zoom } from 'medium-zoom'
import ApiTag from './components/ApiTag.vue'
import './custom.css'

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

    return () => h(DefaultTheme.Layout)
  }
})

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    // 全局注册：全站任意 .md 文件可直接使用 <ApiTag />，无需逐个 import
    app.component('ApiTag', ApiTag)
  }
} satisfies Theme

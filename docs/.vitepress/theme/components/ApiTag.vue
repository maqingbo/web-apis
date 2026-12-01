<script setup lang="ts">
import { computed } from 'vue'

export type TagType =
  | 'whatwg'
  | 'w3c'
  | 'ecma'
  | 'khronos'
  | 'ietf'
  | 'wicg'
  | 'vendor'
  | 'universal'
  | 'hybrid'
  | 'pc-only'
  | 'server-only'
  | 'env-pc'
  | 'env-server'
  | 'standard'
  | 'non-standard'

const props = withDefaults(
  defineProps<{
    type?: TagType
    text?: string
  }>(),
  {
    type: 'universal',
    text: ''
  }
)

const defaultLabelMap: Record<TagType, string> = {
  whatwg: 'WHATWG',
  w3c: 'W3C',
  ecma: 'Ecma International',
  khronos: 'Khronos Group',
  ietf: 'IETF',
  wicg: 'WICG 孵化器',
  vendor: '厂商扩展',
  universal: '全端通用',
  hybrid: '通用 + 端侧专属',
  'pc-only': '仅 PC 浏览器',
  'server-only': '仅服务端专属',
  'env-pc': 'PC 浏览器端',
  'env-server': '服务端运行时',
  standard: '正式标准',
  'non-standard': '含实验/扩展'
}

const displayLabel = computed(() => props.text || defaultLabelMap[props.type] || '')
</script>

<template>
  <span class="api-tag"
        :class="`tag-${type}`">
    <slot>{{ displayLabel }}</slot>
  </span>
</template>

<style scoped>
.api-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  margin: 2px 4px 2px 0;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
  border-radius: 6px;
  white-space: nowrap;
  vertical-align: middle;
}

/* 1. 标准制定组织与来源配色 */
.tag-whatwg {
  color: #15803d;
  background: rgba(34, 197, 94, 0.14);
  border: 1px solid rgba(34, 197, 94, 0.3);
}

.tag-w3c {
  color: #0369a1;
  background: rgba(14, 165, 233, 0.14);
  border: 1px solid rgba(14, 165, 233, 0.3);
}

.tag-ecma {
  color: #b91c1c;
  background: rgba(239, 68, 68, 0.14);
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.tag-khronos,
.tag-ietf {
  color: #0f766e;
  background: rgba(20, 184, 166, 0.14);
  border: 1px solid rgba(20, 184, 166, 0.3);
}

.tag-wicg {
  color: #b45309;
  background: rgba(245, 158, 11, 0.15);
  border: 1px solid rgba(245, 158, 11, 0.32);
}

.tag-vendor {
  color: #9a3412;
  background: rgba(234, 88, 12, 0.15);
  border: 1px solid rgba(234, 88, 12, 0.32);
}

/* 2. 跨端兼容属性配色 */
.tag-universal {
  color: #047857;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(16, 185, 129, 0.35);
}

.tag-hybrid {
  color: #a16207;
  background: rgba(234, 179, 8, 0.16);
  border: 1px solid rgba(234, 179, 8, 0.35);
}

.tag-pc-only {
  color: #c2410c;
  background: rgba(249, 115, 22, 0.15);
  border: 1px solid rgba(249, 115, 22, 0.32);
}

.tag-server-only {
  color: #6d28d9;
  background: rgba(139, 92, 246, 0.15);
  border: 1px solid rgba(139, 92, 246, 0.32);
}

/* 3. 运行宿主环境配色 */
.tag-env-pc {
  color: #9a3412;
  background: rgba(234, 88, 12, 0.12);
  border: 1px solid rgba(234, 88, 12, 0.25);
}

.tag-env-server {
  color: #5b21b6;
  background: rgba(124, 58, 237, 0.12);
  border: 1px solid rgba(124, 58, 237, 0.25);
}

/* 4. 规范状态配色 */
.tag-standard {
  color: #166534;
  background: rgba(22, 163, 74, 0.15);
  border: 1px solid rgba(22, 163, 74, 0.32);
}

.tag-non-standard {
  color: #92400e;
  background: rgba(217, 119, 6, 0.16);
  border: 1px solid rgba(217, 119, 6, 0.35);
}
</style>

<!-- 全局暗黑模式适配 -->
<style>
.dark .tag-whatwg {
  color: #4ade80;
}

.dark .tag-w3c {
  color: #38bdf8;
}

.dark .tag-ecma {
  color: #f87171;
}

.dark .tag-khronos,
.dark .tag-ietf {
  color: #2dd4bf;
}

.dark .tag-wicg {
  color: #fbbf24;
}

.dark .tag-vendor {
  color: #fb923c;
}

.dark .tag-universal {
  color: #34d399;
}

.dark .tag-hybrid {
  color: #facc15;
}

.dark .tag-pc-only {
  color: #fb923c;
}

.dark .tag-server-only {
  color: #a78bfa;
}

.dark .tag-env-pc {
  color: #fdba74;
}

.dark .tag-env-server {
  color: #c4b5fd;
}

.dark .tag-standard {
  color: #4ade80;
}

.dark .tag-non-standard {
  color: #fcd34d;
}
</style>

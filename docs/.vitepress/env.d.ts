/// <reference types="vite/client" />

/** 让 TypeScript / vue-tsc 能识别 .vue 单文件组件的默认导出 */
declare module '*.vue' {
  import type { Component } from 'vue'
  const component: Component
  export default component
}

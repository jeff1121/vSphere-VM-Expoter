// jQWidgets 核心必須最先載入，確保 window.JQXLite / jqxBaseFramework / jqx 已初始化
import '@/vendor/jqwidgets/jqxcore.js'
import '@/vendor/jqwidgets/jqxdata.js'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import '@/vendor/jqwidgets/styles/jqx.base.css'
import '@/vendor/jqwidgets/styles/jqx.fluent.css'
import './styles/theme-tokens.css'
import './styles/jqx-glass-neo.css'
import './style.css'

import App from './App.vue'
import router from './router'

const pinia = createPinia()

createApp(App).use(pinia).use(router).mount('#app')

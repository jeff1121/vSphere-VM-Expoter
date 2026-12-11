<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import JqxProgressBar from '@/vendor/jqwidgets-vue3/vue_jqxprogressbar.vue'

const props = defineProps({
  value: { type: Number, default: 0 },
  status: { type: String, default: 'Running' },
})

const barRef = ref(null)
const wrapRef = ref(null)
let resizeObserver = null
const clamp = (v) => Math.max(0, Math.min(100, Number(v) || 0))

const refreshBar = () => {
  const selector = barRef.value?.componentSelector
  if (!selector || !window.JQXLite) return
  window.JQXLite(selector).jqxProgressBar('refresh')
}

onMounted(() => {
  // 以 auto-create=false 手動建立，並將 animationDuration 設為 0 改由 CSS transition 平滑補間
  barRef.value?.createComponent({
    theme: 'fluent',
    width: '100%',
    height: 14,
    value: clamp(props.value),
    animationDuration: 0,
  })
  // 容器寬度改變（如出現下載按鈕或視窗縮放）時重算進度條像素寬度
  if (wrapRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(refreshBar)
    resizeObserver.observe(wrapRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})

watch(
  () => props.value,
  (next) => {
    barRef.value?.val(clamp(next))
  }
)
</script>

<template>
  <div
    ref="wrapRef"
    class="task-progress"
    :class="{
      'is-running': status === 'Running',
      'is-completed': status === 'Completed',
      'is-failed': status === 'Failed',
    }"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="clamp(value)"
  >
    <div
      v-memo="[]"
      class="task-progress__bar"
    >
      <JqxProgressBar
        ref="barRef"
        :auto-create="false"
      />
    </div>
    <span class="task-progress__label">{{ clamp(value) }}%</span>
  </div>
</template>

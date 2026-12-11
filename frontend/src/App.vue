<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import JqxButton from '@/vendor/jqwidgets-vue3/vue_jqxbuttons.vue'
import AppIcon from '@/components/AppIcon.vue'
import { useAuthStore } from '@/stores/auth'
import { useTaskStore } from '@/stores/task'

const authStore = useAuthStore()
const taskStore = useTaskStore()
const router = useRouter()

const isLoggedIn = computed(() => !!authStore.sessionId)

const logout = () => {
  authStore.logout()
  taskStore.clearTasks()
  router.push('/')
}
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="app-brand">
        <span
          class="app-brand__badge"
          aria-hidden="true"
        >
          <AppIcon
            name="cube"
            :size="22"
          />
        </span>
        <div class="app-brand__text">
          <span class="app-brand__title">vSphere VM Exporter</span>
          <span class="app-brand__tag">VM 匯出控管中心</span>
        </div>
      </div>

      <div
        v-if="isLoggedIn"
        class="app-session"
      >
        <div
          class="session-pill"
          :title="`${authStore.username} @ ${authStore.host}`"
        >
          <span
            class="session-pill__dot"
            aria-hidden="true"
          />
          <span class="session-pill__text">
            <strong>{{ authStore.host || '-' }}</strong>
            <span class="session-pill__sep">·</span>
            {{ authStore.username || '-' }}
          </span>
        </div>
        <JqxButton
          class="neo-btn neo-btn-soft"
          theme="fluent"
          :height="38"
          :width="104"
          @click="logout"
        >
          <span class="btn-inner"><AppIcon
            name="logout"
            :size="16"
          />登出</span>
        </JqxButton>
      </div>
    </header>

    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

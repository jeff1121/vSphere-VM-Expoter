import { defineStore } from 'pinia'
import { triggerExport, fetchTaskStatus } from '../services/exportService'

export const useTaskStore = defineStore('tasks', {
  state: () => ({
    tasks: {},
    error: '',
    loading: false,
  }),
  actions: {
    async startExport(sessionId, vmId, vmName) {
      this.loading = true
      this.error = ''
      try {
        const { taskId } = await triggerExport(sessionId, vmId, vmName)
        this.tasks[taskId] = { id: taskId, vmId, vmName, status: 'Running', progress: 0 }
        return taskId
      } catch (err) {
        this.error = err?.response?.data || '匯出啟動失敗'
        return null
      } finally {
        this.loading = false
      }
    },
    async refreshTask(sessionId, taskId) {
      try {
        const result = await fetchTaskStatus(sessionId, taskId)
        // 合併舊資料以保留 vmName（後端回傳的 ExportTask 不含名稱）
        const existing = this.tasks[taskId] || {}
        const resolvedVmName = result.vmName || existing.vmName || result.vmId
        this.tasks[taskId] = {
          ...existing,
          ...result,
          ...(resolvedVmName ? { vmName: resolvedVmName } : {}),
        }
        return this.tasks[taskId]
      } catch (err) {
        this.error = err?.response?.data || '查詢任務狀態失敗'
        return null
      }
    },
    // 登出時清除任務，避免切換帳號殘留舊資料
    clearTasks() {
      this.tasks = {}
      this.error = ''
    },
  },
})

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import JqxGrid from '@/vendor/jqwidgets-vue3/vue_jqxgrid.vue'
import JqxInput from '@/vendor/jqwidgets-vue3/vue_jqxinput.vue'
import JqxDropDownList from '@/vendor/jqwidgets-vue3/vue_jqxdropdownlist.vue'
import JqxButton from '@/vendor/jqwidgets-vue3/vue_jqxbuttons.vue'
import JqxWindow from '@/vendor/jqwidgets-vue3/vue_jqxwindow.vue'
import JqxNotification from '@/vendor/jqwidgets-vue3/vue_jqxnotification.vue'
import AppIcon from '@/components/AppIcon.vue'
import TaskProgressBar from '@/components/TaskProgressBar.vue'
import { useAuthStore } from '../stores/auth'
import { useTaskStore } from '../stores/task'
import { fetchVms, powerOffVm } from '../services/vmService'
import {
  escapeHtml,
  formatBytes,
  formatPowerStateLabel,
  gridLocalizationZhTw,
  isPoweredOn,
  normalizeTaskStatus,
} from '../utils/formatters'

const authStore = useAuthStore()
const taskStore = useTaskStore()
const router = useRouter()

const loading = ref(false)
const vms = ref([])
const error = ref('')
const search = ref('')
const powerFilter = ref('all')
const exportingIds = reactive(new Set())
const poweringOffIds = reactive(new Set())
let pollHandle = null
let reloadTimer = null

const gridRef = ref(null)
const windowRef = ref(null)
const pendingVm = ref(null)

const noticeInfoRef = ref(null)
const noticeSuccessRef = ref(null)
const noticeErrorRef = ref(null)

const toMessage = (data, fallback) => (typeof data === 'string' && data ? data : fallback)

// ---------- 通知（jqxNotification.open 會 clone host，故先同步更新 host 內文字再開啟） ----------
const notify = (type, message) => {
  const target = { info: noticeInfoRef, success: noticeSuccessRef, error: noticeErrorRef }[type]?.value
  if (!target) return
  const host = document.querySelector(target.componentSelector)
  const msgEl = host?.querySelector('.notif-msg')
  if (msgEl) msgEl.textContent = message
  target.open()
}

// ---------- KPI ----------
const powerCounts = computed(() => {
  const on = vms.value.filter((v) => isPoweredOn(v.powerState)).length
  return { on, off: vms.value.length - on }
})
const totalBytes = computed(() =>
  vms.value.reduce((sum, v) => sum + (Number(v.provisionedBytes) || 0), 0)
)
const taskList = computed(() => Object.values(taskStore.tasks))
const taskCounts = computed(() => {
  const counts = { running: 0, completed: 0, failed: 0 }
  taskList.value.forEach((t) => {
    const s = normalizeTaskStatus(t.status).key
    if (s === 'Completed') counts.completed += 1
    else if (s === 'Failed') counts.failed += 1
    else counts.running += 1
  })
  return counts
})
const onPercent = computed(() =>
  vms.value.length ? Math.round((powerCounts.value.on / vms.value.length) * 100) : 0
)

// ---------- Grid（source / columns 為非響應式常數，避免 Vue 重繪重置狀態） ----------
const gridSource = {
  datatype: 'array',
  localdata: [],
  datafields: [
    { name: 'id', type: 'string' },
    { name: 'name', type: 'string' },
    { name: 'powerState', type: 'string' },
    { name: 'provisionedBytes', type: 'number' },
  ],
}
const dataAdapter = new window.jqx.dataAdapter(gridSource)

const actionButton = (action, label, vmId, { disabled, busy, variant }) =>
  `<button type="button" class="grid-btn grid-btn--${variant}${busy ? ' is-busy' : ''}" data-action="${action}" data-vm-id="${escapeHtml(vmId)}"${disabled || busy ? ' disabled' : ''}>${busy ? '處理中...' : label}</button>`

const gridColumns = [
  {
    text: 'VM ID',
    datafield: 'id',
    width: '14%',
    minwidth: 110,
    cellsrenderer: (row, field, value) =>
      `<div class="cell cell--mono">${escapeHtml(value)}</div>`,
  },
  {
    text: '虛擬機名稱',
    datafield: 'name',
    width: '28%',
    minwidth: 180,
    cellsrenderer: (row, field, value) =>
      `<div class="cell cell--strong" title="${escapeHtml(value)}">${escapeHtml(value)}</div>`,
  },
  {
    text: '電源狀態',
    datafield: 'powerState',
    width: '15%',
    minwidth: 120,
    cellsrenderer: (row, field, value) => {
      const { label, variant } = formatPowerStateLabel(value)
      return `<div class="cell"><span class="status-pill is-${variant}"><i></i>${label}</span></div>`
    },
  },
  {
    text: '配置容量',
    datafield: 'provisionedBytes',
    width: '17%',
    minwidth: 120,
    cellsalign: 'right',
    align: 'right',
    cellsrenderer: (row, field, value) =>
      `<div class="cell cell--mono cell--right">${escapeHtml(formatBytes(value))}</div>`,
  },
  {
    text: '操作',
    datafield: 'actions',
    width: '26%',
    minwidth: 210,
    sortable: false,
    filterable: false,
    menu: false,
    cellsrenderer: (row, field, value, defaultHtml, props, rowData) => {
      const id = rowData.id
      return `<div class="cell cell--actions">${actionButton('export', '匯出 OVA', id, {
        variant: 'primary',
        busy: exportingIds.has(id),
      })}${actionButton('poweroff', '關機', id, {
        variant: 'danger',
        disabled: !isPoweredOn(rowData.powerState),
        busy: poweringOffIds.has(id),
      })}</div>`
    },
  },
]

const filteredVms = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return vms.value.filter((vm) => {
    if (powerFilter.value === 'on' && !isPoweredOn(vm.powerState)) return false
    if (powerFilter.value === 'off' && isPoweredOn(vm.powerState)) return false
    if (!keyword) return true
    return (
      (vm.name || '').toLowerCase().includes(keyword) ||
      (vm.id || '').toLowerCase().includes(keyword)
    )
  })
})

const rebindGrid = () => {
  gridSource.localdata = filteredVms.value.map((v) => ({ ...v }))
  gridRef.value?.updatebounddata('data')
}
const refreshGridCells = () => gridRef.value?.refresh()

watch(filteredVms, rebindGrid)
watch([() => exportingIds.size, () => poweringOffIds.size], refreshGridCells)

const powerOptions = ['全部狀態', '開機中', '已關機']
const onPowerFilterSelect = (event) => {
  const index = event?.args?.index
  if (index === undefined) return
  powerFilter.value = ['all', 'on', 'off'][index] || 'all'
}

// ---------- 資料載入 ----------
const loadVms = async (silent = false) => {
  if (!authStore.sessionId) {
    router.push('/')
    return
  }
  loading.value = true
  error.value = ''
  gridRef.value?.showloadelement()
  try {
    vms.value = await fetchVms(authStore.sessionId)
    if (!silent) notify('info', `已載入 ${vms.value.length} 台虛擬機`)
  } catch (err) {
    error.value = toMessage(err?.response?.data, '無法取得 VM 列表')
  } finally {
    loading.value = false
    gridRef.value?.hideloadelement()
  }
}

// ---------- 匯出任務 ----------
const stopPolling = () => {
  if (!pollHandle) return
  clearInterval(pollHandle)
  pollHandle = null
}

const refreshActiveTasks = async () => {
  const active = taskList.value.filter((t) => !normalizeTaskStatus(t.status).terminal && t.id)
  if (!active.length) return false
  await Promise.all(
    active.map(async (task) => {
      const result = await taskStore.refreshTask(authStore.sessionId, task.id)
      if (!result) return
      const next = normalizeTaskStatus(result.status)
      if (next.key === 'Completed') notify('success', `「${result.vmName}」匯出完成，可下載 OVA`)
      else if (next.key === 'Failed') notify('error', `「${result.vmName}」匯出失敗`)
    })
  )
  return true
}

const beginPolling = () => {
  if (pollHandle) return
  pollHandle = setInterval(async () => {
    if (!authStore.sessionId) {
      stopPolling()
      return
    }
    const hasActive = await refreshActiveTasks()
    if (!hasActive) stopPolling()
  }, 1500)
}

const startExport = async (vmId) => {
  const vm = vms.value.find((v) => v.id === vmId)
  if (!vm || !authStore.sessionId) return
  exportingIds.add(vmId)
  const taskId = await taskStore.startExport(authStore.sessionId, vm.id, vm.name)
  exportingIds.delete(vmId)
  if (taskId) {
    notify('info', `已開始匯出「${vm.name}」`)
    await taskStore.refreshTask(authStore.sessionId, taskId)
    beginPolling()
  } else {
    notify('error', toMessage(taskStore.error, '匯出啟動失敗'))
  }
}

// ---------- 關機（二次確認） ----------
const openPowerOffDialog = (vmId) => {
  const vm = vms.value.find((v) => v.id === vmId)
  if (!vm) return
  pendingVm.value = vm
  windowRef.value?.open()
}
const closeDialog = () => windowRef.value?.close()

const confirmPowerOff = async () => {
  const vm = pendingVm.value
  closeDialog()
  if (!vm || !authStore.sessionId) return
  poweringOffIds.add(vm.id)
  try {
    const result = await powerOffVm(authStore.sessionId, vm.id)
    notify('success', result?.message || `已送出「${vm.name}」關機指令`)
    reloadTimer = setTimeout(() => loadVms(true), 1500)
  } catch (err) {
    notify('error', toMessage(err?.response?.data, '關機失敗'))
  } finally {
    poweringOffIds.delete(vm.id)
  }
}

// ---------- Grid 操作按鈕（事件委派） ----------
const onGridClick = (event) => {
  const btn = event.target.closest?.('[data-action]')
  if (!btn || btn.disabled) return
  const { action, vmId } = btn.dataset
  if (action === 'export') startExport(vmId)
  else if (action === 'poweroff') openPowerOffDialog(vmId)
}

const openDownload = (url) => window.open(url, '_blank', 'noopener')

onMounted(async () => {
  await loadVms(true)
  if (authStore.sessionId && taskList.value.length) beginPolling()
})

onBeforeUnmount(() => {
  stopPolling()
  clearTimeout(reloadTimer)
})
</script>

<template>
  <section class="page-shell dashboard-page">
    <!-- KPI -->
    <div class="kpi-grid">
      <article class="neo-kpi-card">
        <span class="kpi__icon">
          <AppIcon
            name="vm"
            :size="20"
          />
        </span>
        <div class="kpi__body">
          <span class="kpi__label">虛擬機總數</span>
          <strong class="kpi__value">{{ vms.length }}<small> 台</small></strong>
        </div>
      </article>
      <article class="neo-kpi-card">
        <span class="kpi__icon is-green">
          <AppIcon
            name="power"
            :size="20"
          />
        </span>
        <div class="kpi__body">
          <span class="kpi__label">電源狀態</span>
          <strong class="kpi__value kpi__value--sm">
            <span class="dot is-on" />開機 {{ powerCounts.on }}
            <span class="dot is-off" />關機 {{ powerCounts.off }}
          </strong>
          <span class="kpi__bar"><i :style="{ width: onPercent + '%' }" /></span>
        </div>
      </article>
      <article class="neo-kpi-card">
        <span class="kpi__icon is-accent">
          <AppIcon
            name="server"
            :size="20"
          />
        </span>
        <div class="kpi__body">
          <span class="kpi__label">總配置容量</span>
          <strong class="kpi__value kpi__value--mono">{{ formatBytes(totalBytes) }}</strong>
        </div>
      </article>
      <article class="neo-kpi-card">
        <span class="kpi__icon is-violet">
          <AppIcon
            name="export"
            :size="20"
          />
        </span>
        <div class="kpi__body">
          <span class="kpi__label">匯出任務</span>
          <strong class="kpi__value kpi__value--sm">
            進行 {{ taskCounts.running }} · 完成 {{ taskCounts.completed }} · 失敗 {{ taskCounts.failed }}
          </strong>
        </div>
      </article>
    </div>

    <!-- VM 清單 -->
    <section class="glass-panel panel">
      <header class="panel__head">
        <div>
          <h2 class="panel__title">
            VM 列表
          </h2>
          <p class="panel__sub">
            Host：{{ authStore.host || '未登入' }} ｜ User：{{ authStore.username || '-' }}
          </p>
        </div>
        <div class="toolbar">
          <JqxInput
            v-model="search"
            theme="fluent"
            :width="240"
            :height="40"
            place-holder="搜尋 VM 名稱或 ID"
          />
          <JqxDropDownList
            theme="fluent"
            :width="150"
            :height="40"
            :source="powerOptions"
            :selected-index="0"
            :auto-drop-down-height="true"
            @select="onPowerFilterSelect"
          />
          <JqxButton
            class="neo-btn neo-btn-soft"
            theme="fluent"
            :width="120"
            :height="40"
            :disabled="loading"
            @click="loadVms(false)"
          >
            <span class="btn-inner">
              <AppIcon
                name="refresh"
                :size="16"
              />重新整理
            </span>
          </JqxButton>
        </div>
      </header>

      <div
        v-if="error"
        class="inline-alert is-error"
        role="alert"
      >
        <AppIcon
          name="alert"
          :size="18"
        /><span>{{ error }}</span>
      </div>

      <div
        class="grid-wrap"
        @click="onGridClick"
      >
        <JqxGrid
          ref="gridRef"
          theme="fluent"
          width="100%"
          :source="dataAdapter"
          :columns="gridColumns"
          :autoheight="true"
          :pageable="true"
          :pagerheight="48"
          :pagesize="10"
          :pagesizeoptions="['5', '10', '20', '50']"
          :sortable="true"
          :altrows="true"
          :columnsresize="true"
          :rowsheight="56"
          :columnsheight="46"
          :enablehover="true"
          selectionmode="none"
          :localization="gridLocalizationZhTw"
        />
      </div>
    </section>

    <!-- 任務監控 -->
    <section class="glass-panel panel">
      <header class="panel__head">
        <div>
          <h2 class="panel__title">
            匯出任務監控
          </h2>
          <p class="panel__sub">
            每 1.5 秒自動更新進度
          </p>
        </div>
        <span class="count-badge">{{ taskList.length }} 筆</span>
      </header>

      <div
        v-if="!taskList.length"
        class="empty-state"
      >
        <AppIcon
          name="export"
          :size="28"
        />
        <p>尚無匯出任務</p>
        <small>在上方 VM 列表點擊「匯出 OVA」，即可在此即時追蹤進度。</small>
      </div>

      <ul
        v-else
        class="task-list"
      >
        <li
          v-for="task in taskList"
          :key="task.id"
          class="task-item"
        >
          <div class="task-item__main">
            <div class="task-item__title">
              <strong>{{ task.vmName || task.vmId }}</strong>
              <span
                class="status-pill"
                :class="`is-${normalizeTaskStatus(task.status).variant}`"
              >
                <i />{{ normalizeTaskStatus(task.status).label }}
              </span>
            </div>
            <div class="task-item__meta">
              <span>VM：{{ task.vmId }}</span>
              <span>Task：{{ task.id }}</span>
            </div>
            <TaskProgressBar
              :value="Number(task.progress) || 0"
              :status="normalizeTaskStatus(task.status).key"
            />
            <div
              v-if="task.error"
              class="inline-alert is-error"
              role="alert"
            >
              <AppIcon
                name="alert"
                :size="16"
              /><span>{{ task.error }}</span>
            </div>
          </div>
          <div class="task-item__action">
            <JqxButton
              v-if="task.downloadUrl"
              class="neo-btn neo-btn-accent"
              theme="fluent"
              :width="132"
              :height="40"
              @click="openDownload(task.downloadUrl)"
            >
              <span class="btn-inner">
                <AppIcon
                  name="download"
                  :size="16"
                />下載 OVA
              </span>
            </JqxButton>
          </div>
        </li>
      </ul>
    </section>

    <!-- 關機確認 -->
    <JqxWindow
      ref="windowRef"
      theme="fluent"
      :auto-open="false"
      :is-modal="true"
      :resizable="false"
      :draggable="true"
      :width="440"
      :max-width="440"
      :min-height="200"
      :modal-opacity="0.35"
      :show-close-button="true"
    >
      <div class="dialog-title">
        確認關機
      </div>
      <div class="dialog-body">
        <div class="dialog-warn">
          <span class="dialog-warn__icon">
            <AppIcon
              name="alert"
              :size="22"
            />
          </span>
          <div>
            <p>
              確定要關閉虛擬機
              <strong>{{ pendingVm?.name }}</strong>
              嗎？
            </p>
            <p class="dialog-meta">
              VM ID：{{ pendingVm?.id }}
            </p>
            <p class="dialog-hint">
              關機後運行中的服務將中斷，請確認已通知相關使用者。
            </p>
          </div>
        </div>
        <div class="dialog-actions">
          <JqxButton
            class="neo-btn neo-btn-soft"
            theme="fluent"
            :width="110"
            :height="40"
            @click="closeDialog"
          >
            <span class="btn-inner">取消</span>
          </JqxButton>
          <JqxButton
            class="neo-btn neo-btn-danger"
            theme="fluent"
            :width="130"
            :height="40"
            @click="confirmPowerOff"
          >
            <span class="btn-inner">確認關機</span>
          </JqxButton>
        </div>
      </div>
    </JqxWindow>

    <!-- 通知 -->
    <JqxNotification
      ref="noticeInfoRef"
      theme="fluent"
      template="info"
      position="top-right"
      :auto-open="false"
      :auto-close="true"
      :auto-close-delay="3500"
      :width="340"
    >
      <div class="notif-msg" />
    </JqxNotification>
    <JqxNotification
      ref="noticeSuccessRef"
      theme="fluent"
      template="success"
      position="top-right"
      :auto-open="false"
      :auto-close="true"
      :auto-close-delay="3500"
      :width="340"
    >
      <div class="notif-msg" />
    </JqxNotification>
    <JqxNotification
      ref="noticeErrorRef"
      theme="fluent"
      template="error"
      position="top-right"
      :auto-open="false"
      :auto-close="true"
      :auto-close-delay="5000"
      :width="340"
    >
      <div class="notif-msg" />
    </JqxNotification>
  </section>
</template>

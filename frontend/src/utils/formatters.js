// 共用格式化工具：容量、電源狀態、任務狀態、HTML 跳脫與 Grid 在地化

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']

/** 將位元組轉為易讀容量（例如 50.00 GB），無效值回傳 '-' */
export const formatBytes = (bytes) => {
  const value = Number(bytes)
  if (bytes === null || bytes === undefined || bytes === '' || Number.isNaN(value) || value < 0) {
    return '-'
  }
  if (value === 0) return '0 B'
  const exponent = Math.min(Math.floor(Math.log(value) / Math.log(1024)), UNITS.length - 1)
  const scaled = value / Math.pow(1024, exponent)
  return `${scaled.toFixed(exponent === 0 ? 0 : 2)} ${UNITS[exponent]}`
}

/** 判斷是否為開機狀態（相容 POWERED_ON / POWEREDON / poweredOn） */
export const isPoweredOn = (state) => {
  const s = (state || '').toString().toUpperCase().replace(/_/g, '')
  return s === 'POWEREDON'
}

/** 電源狀態轉為顯示標籤與樣式變體 */
export const formatPowerStateLabel = (state) => {
  const s = (state || '').toString().toUpperCase().replace(/_/g, '')
  if (s === 'POWEREDON') return { label: '開機中', variant: 'on' }
  if (s === 'POWEREDOFF') return { label: '已關機', variant: 'off' }
  if (s === 'SUSPENDED') return { label: '已暫停', variant: 'unknown' }
  return { label: '未知', variant: 'unknown' }
}

const TASK_STATUS_BY_NUMBER = { 0: 'Pending', 1: 'Running', 2: 'Completed', 3: 'Failed' }

const TASK_STATUS_META = {
  Pending: { label: '排隊中', variant: 'pending' },
  Running: { label: '匯出中', variant: 'running' },
  Completed: { label: '已完成', variant: 'completed' },
  Failed: { label: '失敗', variant: 'failed' },
}

/** 統一任務狀態（數字或字串）並回傳 key、繁中標籤、樣式變體與是否為終態 */
export const normalizeTaskStatus = (status) => {
  const key = typeof status === 'number' ? TASK_STATUS_BY_NUMBER[status] : status
  const meta = TASK_STATUS_META[key] || { label: key || '-', variant: 'pending' }
  return {
    key: key || 'Pending',
    label: meta.label,
    variant: meta.variant,
    terminal: key === 'Completed' || key === 'Failed',
  }
}

/** HTML 實體跳脫，避免在 Grid cellsrenderer 拼接 HTML 時產生 XSS */
export const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

/** JqxGrid 繁體中文在地化設定 */
export const gridLocalizationZhTw = {
  pagergotopagestring: '前往頁碼:',
  pagershowrowsstring: '每頁筆數:',
  pagerrangestring: ' / ',
  pagernextbuttonstring: '下一頁',
  pagerpreviousbuttonstring: '上一頁',
  sortascendingstring: '遞增排序',
  sortdescendingstring: '遞減排序',
  sortremovestring: '移除排序',
  emptydatastring: '尚無虛擬機資料',
  loadtext: '載入中...',
  filterstring: '篩選',
  clearstring: '清除',
  applyfilterstring: '套用',
  cancelfilterstring: '取消',
  firstDay: 1,
}

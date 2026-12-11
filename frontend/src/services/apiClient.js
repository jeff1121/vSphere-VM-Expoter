import axios from 'axios'

const baseURL = window.config?.VITE_API_BASE_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

const apiClient = axios.create({
  baseURL,
  timeout: 15000,
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/api/auth/login')
    if (error.response && error.response.status === 401 && !isLoginRequest) {
      // 非登入請求遇到 401 代表 Session 失效，清除狀態並導回登入頁
      localStorage.removeItem('vsphere-session')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export default apiClient

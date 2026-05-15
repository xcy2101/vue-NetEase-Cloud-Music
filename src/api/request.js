import axios from 'axios'
import { NETEASE_COOKIE_KEY } from '@/constants/auth'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
  withCredentials: true
})

request.interceptors.request.use((config) => {
  try {
    const cookie = localStorage.getItem(NETEASE_COOKIE_KEY)
    if (cookie) {
      // 不要对 cookie 再做 encodeURIComponent：axios 拼 query 时会再编码一次，会导致双重编码，
      // Enhanced 无法识别，/user/account 会返回 profile: null。
      config.params = { ...config.params, cookie }
    }
  } catch {
    /* ignore */
  }
  return config
})

request.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.msg || err.message || '网络错误'
    return Promise.reject(new Error(msg))
  }
)

export default request

import axios from 'axios'

const axiosInstance = axios.create({
  baseURL: import.meta.env?.VITE_API_URL ?? import.meta.env?.VITE_API_BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

// 서버가 보낸 { message }를 error.message로 꺼내 둔다. status는 error.response.status 그대로.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    error.message = error.response?.data?.message ?? '서버와 연결할 수 없습니다.'
    return Promise.reject(error)
  },
)

export default axiosInstance

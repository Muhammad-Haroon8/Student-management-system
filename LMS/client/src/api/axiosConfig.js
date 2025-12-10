import axios from 'axios'
import { API_BASE_URL } from '../config/api'

const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// Request interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        console.log(`[API] ${config.method.toUpperCase()} ${config.url}`, {
            headers: config.headers,
            data: config.data
        })
        return config
    },
    (error) => {
        console.error('[API] Request error:', error)
        return Promise.reject(error)
    }
)

// Response interceptor
axiosInstance.interceptors.response.use(
    (response) => {
        console.log(`[API] Response ${response.status} from ${response.config.url}`, response.data)
        return response
    },
    (error) => {
        console.error(`[API] Error ${error.response?.status} from ${error.config?.url}`, {
            message: error.message,
            response: error.response?.data
        })
        return Promise.reject(error)
    }
)

export default axiosInstance

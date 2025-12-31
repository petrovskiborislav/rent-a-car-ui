import axios from 'axios'
import { getAccessToken } from './tokenStore'

type ApiErrorShape = {
    message?: string
}

export const http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5229',
})

http.interceptors.request.use((config) => {
    const token = getAccessToken()
    if (token) {
        config.headers = config.headers ?? {}
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

http.interceptors.response.use(
    (response) => response,
    (error) => {
        const apiMessage = (error?.response?.data as ApiErrorShape | undefined)?.message
        if (apiMessage) {
            error.message = apiMessage
        }
        return Promise.reject(error)
    }
)

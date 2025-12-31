import { http } from '../lib/http'
import { setAccessToken } from '../lib/tokenStore'
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from './types'

export async function login(body: LoginRequest): Promise<LoginResponse> {
    const { data } = await http.post<LoginResponse>('/api/auth/login', body)
    console.log('Login response data:', data)
    setAccessToken(data.accessToken)
    return data
}

export async function register(body: RegisterRequest): Promise<RegisterResponse> {
    const { data } = await http.post<RegisterResponse>('/api/auth/register', body)
    return data
}

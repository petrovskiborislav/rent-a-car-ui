import { http } from '../lib/http'
import type { CarResponse, MeResponse } from './types'

export async function getMe(): Promise<MeResponse> {
    const { data } = await http.get<MeResponse>('/api/users/me')
    return data
}

export async function getMyFavorites(): Promise<CarResponse[]> {
    const { data } = await http.get<CarResponse[]>('/api/users/me/favorites')
    return data
}

export async function addFavorite(carId: number): Promise<void> {
    await http.post(`/api/users/me/favorites/${carId}`)
}

export async function removeFavorite(carId: number): Promise<void> {
    await http.delete(`/api/users/me/favorites/${carId}`)
}

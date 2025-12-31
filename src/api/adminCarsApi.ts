import { http } from '../lib/http'
import type { CarResponse } from './types'

export type CreateCarRequest = {
    make: string
    model: string
    year: number
    plateNumber: string
    categoryId: number
    currentLocationId: number
    dailyBasePrice: number
    isActive: boolean
    imageUrl?: string
}

export async function createCar(body: CreateCarRequest): Promise<CarResponse> {
    const { data } = await http.post<CarResponse>('/api/cars', body)
    return data
}

export async function uploadCarImage(carId: number, file: File): Promise<CarResponse> {
    const form = new FormData()
    form.set('image', file)

    const { data } = await http.post<CarResponse>(`/api/cars/${carId}/image`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
    })

    return data
}

export async function updateCar(id: number, body: CreateCarRequest): Promise<CarResponse> {
    const { data } = await http.put<CarResponse>(`/api/cars/${id}`, body)
    return data
}

export async function deleteCar(id: number): Promise<void> {
    await http.delete(`/api/cars/${id}`)
}

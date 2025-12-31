import { http } from '../lib/http'
import type { CarResponse, TariffPlanResponse } from './types'

export async function listCars(params?: {
    categoryId?: number
    locationId?: number
    isActive?: boolean
}): Promise<CarResponse[]> {
    const { data } = await http.get<CarResponse[]>('/api/cars', { params })
    return data
}

export async function getCar(id: number): Promise<CarResponse> {
    const { data } = await http.get<CarResponse>(`/api/cars/${id}`)
    return data
}

export async function listAvailableCars(params: {
    from: string
    to: string
    pickupLocationId: number
    categoryId?: number
}): Promise<CarResponse[]> {
    const { data } = await http.get<CarResponse[]>('/api/cars/available', { params })
    return data
}

export async function listCarTariffPlans(carId: number): Promise<TariffPlanResponse[]> {
    const { data } = await http.get<TariffPlanResponse[]>(`/api/cars/${carId}/tariff-plans`)
    return data
}

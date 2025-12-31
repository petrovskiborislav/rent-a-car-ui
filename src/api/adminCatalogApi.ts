import { http } from '../lib/http'
import type { CarCategoryResponse, ExtraServiceResponse, LocationResponse, TariffPlanResponse } from './types'

export async function createCarCategory(body: { name: string; description?: string }): Promise<CarCategoryResponse> {
    const { data } = await http.post<CarCategoryResponse>('/api/car-categories', body)
    return data
}

export async function updateCarCategory(
    id: number,
    body: { name: string; description?: string },
): Promise<CarCategoryResponse> {
    const { data } = await http.put<CarCategoryResponse>(`/api/car-categories/${id}`, body)
    return data
}

export async function deleteCarCategory(id: number): Promise<void> {
    await http.delete(`/api/car-categories/${id}`)
}

export async function createLocation(body: {
    name: string
    city: string
    address: string
    latitude: number
    longitude: number
}): Promise<LocationResponse> {
    const { data } = await http.post<LocationResponse>('/api/locations', body)
    return data
}

export async function updateLocation(
    id: number,
    body: { name: string; city: string; address: string; latitude: number; longitude: number },
): Promise<LocationResponse> {
    const { data } = await http.put<LocationResponse>(`/api/locations/${id}`, body)
    return data
}

export async function deleteLocation(id: number): Promise<void> {
    await http.delete(`/api/locations/${id}`)
}

export async function createTariffPlan(body: { name: string; pricePerDay: number }): Promise<TariffPlanResponse> {
    const { data } = await http.post<TariffPlanResponse>('/api/tariff-plans', body)
    return data
}

export async function updateTariffPlan(
    id: number,
    body: { name: string; pricePerDay: number },
): Promise<TariffPlanResponse> {
    const { data } = await http.put<TariffPlanResponse>(`/api/tariff-plans/${id}`, body)
    return data
}

export async function deleteTariffPlan(id: number): Promise<void> {
    await http.delete(`/api/tariff-plans/${id}`)
}

export async function createExtraService(body: { name: string; price: number }): Promise<ExtraServiceResponse> {
    const { data } = await http.post<ExtraServiceResponse>('/api/extra-services', body)
    return data
}

export async function updateExtraService(
    id: number,
    body: { name: string; price: number },
): Promise<ExtraServiceResponse> {
    const { data } = await http.put<ExtraServiceResponse>(`/api/extra-services/${id}`, body)
    return data
}

export async function deleteExtraService(id: number): Promise<void> {
    await http.delete(`/api/extra-services/${id}`)
}

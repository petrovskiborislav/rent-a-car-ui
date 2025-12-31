import { http } from '../lib/http'
import type { CarCategoryResponse, ExtraServiceResponse, LocationResponse, TariffPlanResponse } from './types'

export async function listCarCategories(): Promise<CarCategoryResponse[]> {
    const { data } = await http.get<CarCategoryResponse[]>('/api/car-categories')
    return data
}

export async function getCarCategory(id: number): Promise<CarCategoryResponse> {
    const { data } = await http.get<CarCategoryResponse>(`/api/car-categories/${id}`)
    return data
}

export async function listLocations(): Promise<LocationResponse[]> {
    const { data } = await http.get<LocationResponse[]>('/api/locations')
    return data
}

export async function getLocation(id: number): Promise<LocationResponse> {
    const { data } = await http.get<LocationResponse>(`/api/locations/${id}`)
    return data
}

export async function listTariffPlans(): Promise<TariffPlanResponse[]> {
    const { data } = await http.get<TariffPlanResponse[]>('/api/tariff-plans')
    return data
}

export async function listExtraServices(): Promise<ExtraServiceResponse[]> {
    const { data } = await http.get<ExtraServiceResponse[]>('/api/extra-services')
    return data
}

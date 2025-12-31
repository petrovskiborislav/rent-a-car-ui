import { http } from '../lib/http'
import type { CreateRentalRequest, CloseRentalRequest, RentalDetailsResponse, RentalResponse } from './types'

export async function listMyRentals(): Promise<RentalResponse[]> {
    const { data } = await http.get<RentalResponse[]>('/api/rentals/mine')
    return data
}

export async function getMyRental(id: number): Promise<RentalResponse> {
    const { data } = await http.get<RentalResponse>(`/api/rentals/mine/${id}`)
    return data
}

export async function getMyRentalDetails(id: number): Promise<RentalDetailsResponse> {
    const { data } = await http.get<RentalDetailsResponse>(`/api/rentals/mine/${id}/details`)
    return data
}

export async function addExtraToMyRental(id: number, body: { extraServiceId: number; quantity: number }): Promise<RentalDetailsResponse> {
    const { data } = await http.post<RentalDetailsResponse>(`/api/rentals/mine/${id}/extras`, body)
    return data
}

export async function removeExtraFromMyRental(id: number, extraServiceId: number): Promise<RentalDetailsResponse> {
    const { data } = await http.delete<RentalDetailsResponse>(`/api/rentals/mine/${id}/extras/${extraServiceId}`)
    return data
}

export async function createRental(body: CreateRentalRequest): Promise<RentalResponse> {
    const { data } = await http.post<RentalResponse>('/api/rentals', body)
    return data
}

export async function listRentals(params?: {
    status?: string
    userId?: string
    reservationId?: number
    from?: string
    to?: string
}): Promise<RentalResponse[]> {
    const { data } = await http.get<RentalResponse[]>('/api/rentals', { params })
    return data
}

export async function getRental(id: number): Promise<RentalResponse> {
    const { data } = await http.get<RentalResponse>(`/api/rentals/${id}`)
    return data
}

export async function getRentalDetails(id: number): Promise<RentalDetailsResponse> {
    const { data } = await http.get<RentalDetailsResponse>(`/api/rentals/${id}/details`)
    return data
}

export async function addExtraToRental(id: number, body: { extraServiceId: number; quantity: number }): Promise<RentalDetailsResponse> {
    const { data } = await http.post<RentalDetailsResponse>(`/api/rentals/${id}/extras`, body)
    return data
}

export async function removeExtraFromRental(id: number, extraServiceId: number): Promise<RentalDetailsResponse> {
    const { data } = await http.delete<RentalDetailsResponse>(`/api/rentals/${id}/extras/${extraServiceId}`)
    return data
}

export async function closeRental(id: number, body: CloseRentalRequest): Promise<RentalResponse> {
    const { data } = await http.put<RentalResponse>(`/api/rentals/${id}/close`, body)
    return data
}

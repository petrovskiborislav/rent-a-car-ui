import { http } from '../lib/http'
import type {
    CreateReservationRequest,
    ReservationDetailsResponse,
    ReservationListItemResponse,
    ReservationResponse,
} from './types'

export async function createReservation(body: CreateReservationRequest): Promise<ReservationResponse> {
    const { data } = await http.post<ReservationResponse>('/api/reservations', body)
    return data
}

export async function listMyReservations(): Promise<ReservationResponse[]> {
    const { data } = await http.get<ReservationResponse[]>('/api/reservations/mine')
    return data
}

export async function cancelReservation(id: number): Promise<void> {
    await http.put(`/api/reservations/${id}/cancel`)
}

export async function listReservations(params?: {
    status?: string
    userId?: string
    carId?: number
    from?: string
    to?: string
}): Promise<ReservationListItemResponse[]> {
    const { data } = await http.get<ReservationListItemResponse[]>('/api/reservations', { params })
    return data
}

export async function getReservation(id: number): Promise<ReservationDetailsResponse> {
    const { data } = await http.get<ReservationDetailsResponse>(`/api/reservations/${id}`)
    return data
}

export async function approveReservation(id: number): Promise<void> {
    await http.put(`/api/reservations/${id}/approve`)
}

export async function rejectReservation(id: number): Promise<void> {
    await http.put(`/api/reservations/${id}/reject`)
}

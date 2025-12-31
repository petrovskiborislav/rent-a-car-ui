import { http } from '../lib/http'
import type { CreatePaymentRequest, PaymentResponse } from './types'

export async function listMyPayments(params?: {
    status?: string
    from?: string
    to?: string
}): Promise<PaymentResponse[]> {
    const { data } = await http.get<PaymentResponse[]>('/api/payments/mine', { params })
    return data
}

export async function getMyPaymentByRental(rentalId: number): Promise<PaymentResponse> {
    const { data } = await http.get<PaymentResponse>(`/api/payments/mine/by-rental/${rentalId}`)
    return data
}

export async function createMyPayment(body: CreatePaymentRequest): Promise<PaymentResponse> {
    const { data } = await http.post<PaymentResponse>('/api/payments/mine', body)
    return data
}

export async function payMyPaymentByRental(rentalId: number): Promise<PaymentResponse> {
    const { data } = await http.put<PaymentResponse>(`/api/payments/mine/by-rental/${rentalId}/pay`)
    return data
}

export async function listPayments(params?: {
    status?: string
    method?: string
    userId?: string
    rentalId?: number
    from?: string
    to?: string
}): Promise<PaymentResponse[]> {
    const { data } = await http.get<PaymentResponse[]>('/api/payments', { params })
    return data
}

export async function getPaymentByRental(rentalId: number): Promise<PaymentResponse> {
    const { data } = await http.get<PaymentResponse>(`/api/payments/by-rental/${rentalId}`)
    return data
}

export async function payPaymentByRental(rentalId: number): Promise<PaymentResponse> {
    const { data } = await http.put<PaymentResponse>(`/api/payments/by-rental/${rentalId}/pay`)
    return data
}

export async function createPayment(body: CreatePaymentRequest): Promise<PaymentResponse> {
    const { data } = await http.post<PaymentResponse>('/api/payments', body)
    return data
}

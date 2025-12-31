export type Role = 'Admin' | 'Employee' | 'Customer'

export type LoginRequest = {
    email: string
    password: string
}

export type LoginResponse = {
    accessToken: string
}

export type RegisterRequest = {
    fullName: string
    email: string
    password: string
    phone: string
    drivingLicenseNumber: string
}

export type RegisterResponse = {
    id: string
    email: string
    fullName: string
}

export type MeResponse = {
    id: string
    email: string
    fullName?: string
    phone?: string
    drivingLicenseNumber?: string
    roles?: Role[]
}

export type CarCategoryResponse = {
    id: number
    name: string
    description?: string
}

export type LocationResponse = {
    id: number
    name: string
    city?: string
    address?: string
    latitude?: number
    longitude?: number
}

export type CarResponse = {
    id: number
    model?: string
    make?: string
    year?: number
    plateNumber?: string
    categoryId?: number
    categoryName?: string
    locationId?: number
    locationName?: string
    currentLocationId?: number
    currentLocationName?: string
    dailyBasePrice?: number
    dailyPrice?: number
    isActive?: boolean
    imageUrl?: string
}

export type TariffPlanResponse = {
    id: number
    name: string
    pricePerDay?: number
}

export type ReservationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled'

export type ReservationResponse = {
    id: number
    userId?: string
    carId: number
    pickupLocationId: number
    dropoffLocationId: number
    startDate: string
    endDate: string
    status?: ReservationStatus
    tariffPlanId?: number | null
}

export type ReservationListItemResponse = {
    id: number
    userId?: string
    carId?: number
    status?: ReservationStatus
    startDate?: string
    endDate?: string
}

export type ReservationDetailsResponse = ReservationResponse & {
    car?: CarResponse
    pickupLocation?: LocationResponse
    dropoffLocation?: LocationResponse
    tariffPlan?: TariffPlanResponse | null
}

export type ExtraServiceResponse = {
    id: number
    name: string
    price?: number
}

export type RentalStatus = 'Open' | 'Closed'

export type RentalResponse = {
    id: number
    reservationId?: number
    userId?: string
    status?: RentalStatus
    startMileage?: number
    endMileage?: number
    startActual?: string | null
    endActual?: string | null
    total?: number
}

export type RentalDetailsResponse = RentalResponse & {
    extras?: Array<{ extraServiceId: number; name?: string; quantity: number; price?: number }>
    breakdown?: {
        base?: number
        extras?: number
        total?: number
    }
}

export type PaymentStatus = 'Pending' | 'Paid'
export type PaymentMethod = 'Cash' | 'Card' | 'BankTransfer' | string

export type PaymentResponse = {
    id: number
    rentalId: number
    userId?: string
    status?: PaymentStatus
    method?: PaymentMethod
    amount?: number
    createdAt?: string
}

export type CreateReservationRequest = {
    carId: number
    pickupLocationId: number
    dropoffLocationId: number
    startDate: string
    endDate: string
    tariffPlanId?: number
}

export type CreateRentalRequest = {
    reservationId: number
    startMileage: number
    startActual?: string
}

export type CloseRentalRequest = {
    endMileage: number
    endActual?: string
}

export type CreatePaymentRequest = {
    rentalId: number
    method: PaymentMethod
}

import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { getErrorMessage } from '../lib/getErrorMessage'
import * as carsApi from '../api/carsApi'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Alert from '../components/ui/Alert'

function formatMoney(value?: number) {
    if (value == null) return '—'
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(value)
    } catch {
        return String(value)
    }
}

export default function CarDetailsPage() {
    const params = useParams()
    const carId = useMemo(() => Number(params.id), [params.id])

    const carQuery = useQuery({
        queryKey: ['car', carId],
        queryFn: () => carsApi.getCar(carId),
        enabled: Number.isFinite(carId) && carId > 0,
    })

    const tariffsQuery = useQuery({
        queryKey: ['carTariffs', carId],
        queryFn: () => carsApi.listCarTariffPlans(carId),
        enabled: Number.isFinite(carId) && carId > 0,
    })

    if (!Number.isFinite(carId) || carId <= 0) {
        return (
            <Card>
                <CardBody>Invalid car id.</CardBody>
            </Card>
        )
    }

    const car = carQuery.data

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Car details</h1>
                    <div className="mt-1 text-sm text-gray-600">Everything you need to know before reserving.</div>
                </div>
                <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/cars">
                    Back to cars
                </Link>
            </div>

            {carQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
            {carQuery.isError && <Alert variant="error">{getErrorMessage(carQuery.error)}</Alert>}

            {car && (
                <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
                    <div className="space-y-4">
                        <Card className="overflow-hidden">
                            <div className="relative aspect-[16/9] w-full bg-gray-100">
                                {car.imageUrl ? (
                                    <img
                                        src={car.imageUrl}
                                        alt={`${car.make ?? ''} ${car.model ?? ''}`.trim() || `Car ${car.id}`}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center text-sm text-gray-500">
                                        No image
                                    </div>
                                )}
                            </div>

                            <CardHeader>
                                <div className="text-lg font-semibold">
                                    {car.make ?? 'Car'} {car.model ?? `#${car.id}`}
                                </div>
                                <div className="mt-1 text-sm text-gray-600">
                                    {(car.categoryName ?? (car.categoryId ? `Category ${car.categoryId}` : '—')) +
                                        ' • ' +
                                        (car.locationName ?? (car.locationId ? `Location ${car.locationId}` : '—'))}
                                </div>
                            </CardHeader>
                            <CardBody>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="rounded-xl bg-gray-50 p-4">
                                        <div className="text-xs font-medium text-gray-600">Daily price</div>
                                        <div className="mt-1 text-xl font-semibold">
                                            {formatMoney(car.dailyPrice ?? car.dailyBasePrice)}
                                        </div>
                                    </div>

                                    <div className="rounded-xl bg-gray-50 p-4">
                                        <div className="text-xs font-medium text-gray-600">Availability</div>
                                        <div
                                            className={
                                                'mt-1 text-xl font-semibold ' +
                                                (car.isActive ? 'text-green-700' : 'text-gray-700')
                                            }
                                        >
                                            {car.isActive ? 'Available' : 'Unavailable'}
                                        </div>
                                    </div>

                                    <div className="rounded-xl bg-white p-4 ring-1 ring-gray-200">
                                        <div className="text-xs font-medium text-gray-600">Category</div>
                                        <div className="mt-1 text-sm font-medium text-gray-900">
                                            {car.categoryName ?? car.categoryId ?? '—'}
                                        </div>
                                    </div>

                                    <div className="rounded-xl bg-white p-4 ring-1 ring-gray-200">
                                        <div className="text-xs font-medium text-gray-600">Location</div>
                                        <div className="mt-1 text-sm font-medium text-gray-900">
                                            {car.locationName ?? car.locationId ?? '—'}
                                        </div>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>

                        <Card>
                            <CardHeader>
                                <div className="font-medium">Tariff plans for this car</div>
                            </CardHeader>
                            <CardBody>
                                {tariffsQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
                                {tariffsQuery.isError && <Alert variant="error">{getErrorMessage(tariffsQuery.error)}</Alert>}

                                {tariffsQuery.data && tariffsQuery.data.length === 0 && (
                                    <div className="text-sm text-gray-600">No tariff plans assigned.</div>
                                )}

                                {tariffsQuery.data && tariffsQuery.data.length > 0 && (
                                    <ul className="space-y-2 text-sm">
                                        {tariffsQuery.data.map((t) => (
                                            <li key={t.id} className="flex items-center justify-between rounded-xl border bg-white px-4 py-3">
                                                <div className="font-medium">{t.name}</div>
                                                <div className="text-gray-700">{formatMoney(t.pricePerDay)} / day</div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </CardBody>
                        </Card>
                    </div>

                    <div className="lg:sticky lg:top-24">
                        <Card>
                            <CardHeader>
                                <div className="font-medium">Reserve this car</div>
                                <div className="mt-1 text-sm text-gray-600">Finish in under a minute.</div>
                            </CardHeader>
                            <CardBody className="space-y-3">
                                <div className="rounded-xl bg-gray-50 p-4">
                                    <div className="text-xs font-medium text-gray-600">Estimated daily rate</div>
                                    <div className="mt-1 text-xl font-semibold">
                                        {formatMoney(car.dailyPrice ?? car.dailyBasePrice)}
                                    </div>
                                </div>

                                <Link
                                    className={
                                        'block w-full rounded-lg px-4 py-2.5 text-center text-sm font-medium text-white ' +
                                        (car.isActive ? 'bg-black hover:bg-gray-900' : 'cursor-not-allowed bg-gray-300')
                                    }
                                    to={car.isActive ? `/reservations/new?carId=${carId}` : '#'}
                                    aria-disabled={!car.isActive}
                                    onClick={(e) => {
                                        if (!car.isActive) e.preventDefault()
                                    }}
                                >
                                    Reserve
                                </Link>

                                <div className="text-xs text-gray-500">You can edit pickup/dropoff and dates on the next screen.</div>
                            </CardBody>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    )
}

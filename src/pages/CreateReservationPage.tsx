import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { getErrorMessage } from '../lib/getErrorMessage'
import * as reservationsApi from '../api/reservationsApi'
import * as catalogApi from '../api/catalogApi'
import * as carsApi from '../api/carsApi'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'

function toIsoOrThrow(value: string): string {
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) throw new Error('Invalid date')
    return d.toISOString()
}

function formatMoney(value?: number) {
    if (value == null) return '—'
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(value)
    } catch {
        return String(value)
    }
}

export default function CreateReservationPage() {
    const navigate = useNavigate()
    const [sp] = useSearchParams()
    const initialCarId = Number(sp.get('carId') ?? '')

    const [carId, setCarId] = useState<number>(Number.isFinite(initialCarId) ? initialCarId : 0)
    const [pickupLocationId, setPickupLocationId] = useState<number>(0)
    const [dropoffLocationId, setDropoffLocationId] = useState<number>(0)
    const [startDate, setStartDate] = useState<string>('')   
    const [endDate, setEndDate] = useState<string>('')   
    const [tariffPlanId, setTariffPlanId] = useState<number | ''>('')

    const locationsQuery = useQuery({ queryKey: ['locations'], queryFn: catalogApi.listLocations })

    const carQuery = useQuery({
        queryKey: ['car', carId],
        queryFn: () => carsApi.getCar(carId),
        enabled: carId > 0,
    })

    const tariffsQuery = useQuery({
        queryKey: ['carTariffs', carId],
        queryFn: () => carsApi.listCarTariffPlans(carId),
        enabled: carId > 0,
    })

    const createMutation = useMutation({
        mutationFn: () =>
            reservationsApi.createReservation({
                carId,
                pickupLocationId,
                dropoffLocationId,
                startDate: toIsoOrThrow(startDate),
                endDate: toIsoOrThrow(endDate),
                tariffPlanId: tariffPlanId === '' ? undefined : tariffPlanId,
            }),
        onSuccess: () => navigate('/reservations'),
    })

    const canSubmit = useMemo(() => {
        return carId > 0 && pickupLocationId > 0 && dropoffLocationId > 0 && !!startDate && !!endDate
    }, [carId, pickupLocationId, dropoffLocationId, startDate, endDate])

    const car = carQuery.data

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Create reservation</h1>
                    <div className="mt-1 text-sm text-gray-600">Choose locations, dates and a tariff plan.</div>
                </div>
                <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/cars">
                    Back to cars
                </Link>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
                <Card>
                    <CardHeader>
                        <div className="font-medium">Reservation details</div>
                    </CardHeader>
                    <CardBody>
                        <form
                            className="space-y-4"
                            onSubmit={(e) => {
                                e.preventDefault()
                                createMutation.mutate()
                            }}
                        >
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">Car</div>
                                    <div className="mt-1 flex gap-2">
                                        <Input
                                            type="number"
                                            min={1}
                                            value={carId || ''}
                                            onChange={(e) => setCarId(Number(e.target.value || 0))}
                                            required
                                        />
                                        <Link
                                            className={
                                                'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium ring-1 ring-gray-200 hover:bg-gray-50 ' +
                                                (carId > 0 ? '' : 'pointer-events-none opacity-50')
                                            }
                                            to={carId > 0 ? `/cars/${carId}` : '#'}
                                        >
                                            View
                                        </Link>
                                    </div>
                                </label>

                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">Tariff plan</div>
                                    <div className="mt-1">
                                        <Select
                                            value={tariffPlanId}
                                            onChange={(e) => setTariffPlanId(e.target.value ? Number(e.target.value) : '')}
                                            disabled={!tariffsQuery.data}
                                        >
                                            <option value="">None</option>
                                            {tariffsQuery.data?.map((t) => (
                                                <option key={t.id} value={t.id}>
                                                    {t.name}
                                                </option>
                                            ))}
                                        </Select>
                                    </div>
                                </label>

                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">Pickup location</div>
                                    <div className="mt-1">
                                        <Select
                                            value={pickupLocationId || ''}
                                            onChange={(e) => setPickupLocationId(Number(e.target.value || 0))}
                                            required
                                        >
                                            <option value="">Select</option>
                                            {locationsQuery.data?.map((l) => (
                                                <option key={l.id} value={l.id}>
                                                    {l.name}
                                                </option>
                                            ))}
                                        </Select>
                                    </div>
                                </label>

                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">Dropoff location</div>
                                    <div className="mt-1">
                                        <Select
                                            value={dropoffLocationId || ''}
                                            onChange={(e) => setDropoffLocationId(Number(e.target.value || 0))}
                                            required
                                        >
                                            <option value="">Select</option>
                                            {locationsQuery.data?.map((l) => (
                                                <option key={l.id} value={l.id}>
                                                    {l.name}
                                                </option>
                                            ))}
                                        </Select>
                                    </div>
                                </label>

                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">Start</div>
                                    <div className="mt-1">
                                        <Input
                                            type="datetime-local"
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                </label>

                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">End</div>
                                    <div className="mt-1">
                                        <Input type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
                                    </div>
                                </label>
                            </div>

                            {createMutation.isError && <Alert variant="error">{getErrorMessage(createMutation.error)}</Alert>}

                            <Button className="w-full py-2.5" type="submit" disabled={!canSubmit || createMutation.isPending}>
                                {createMutation.isPending ? 'Creating…' : 'Confirm reservation'}
                            </Button>
                        </form>
                    </CardBody>
                </Card>

                <div className="lg:sticky lg:top-24">
                    <Card>
                        <CardHeader>
                            <div className="font-medium">Summary</div>
                            <div className="mt-1 text-sm text-gray-600">Review before confirming.</div>
                        </CardHeader>
                        <CardBody className="space-y-3">
                            <div className="rounded-xl bg-gray-50 p-4">
                                <div className="text-xs font-medium text-gray-600">Car</div>
                                <div className="mt-1 text-sm font-medium text-gray-900">
                                    {car
                                        ? `${car.make ?? 'Car'} ${car.model ?? `#${car.id}`}`
                                        : carId
                                          ? `Car #${carId}`
                                          : '—'}
                                </div>
                                {car && (
                                    <div className="mt-1 text-xs text-gray-600">
                                        {car.categoryName ?? '—'} • {car.locationName ?? '—'}
                                    </div>
                                )}
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                <div className="rounded-xl bg-white p-4 ring-1 ring-gray-200">
                                    <div className="text-xs font-medium text-gray-600">Pickup</div>
                                    <div className="mt-1 text-sm font-medium">{pickupLocationId || '—'}</div>
                                </div>
                                <div className="rounded-xl bg-white p-4 ring-1 ring-gray-200">
                                    <div className="text-xs font-medium text-gray-600">Dropoff</div>
                                    <div className="mt-1 text-sm font-medium">{dropoffLocationId || '—'}</div>
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-4 ring-1 ring-gray-200">
                                <div className="text-xs font-medium text-gray-600">Dates</div>
                                <div className="mt-1 text-sm font-medium">
                                    {startDate && endDate ? `${startDate} ? ${endDate}` : '—'}
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-4 ring-1 ring-gray-200">
                                <div className="text-xs font-medium text-gray-600">Daily price</div>
                                <div className="mt-1 text-sm font-semibold">{formatMoney(car?.dailyPrice)}</div>
                            </div>

                            {(carQuery.isError || locationsQuery.isError || tariffsQuery.isError) && (
                                <Alert variant="error">
                                    {getErrorMessage((carQuery.error ?? locationsQuery.error ?? tariffsQuery.error) as unknown)}
                                </Alert>
                            )}
                        </CardBody>
                    </Card>
                </div>
            </div>
        </div>
    )
}

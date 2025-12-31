import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getErrorMessage } from '../lib/getErrorMessage'
import * as carsApi from '../api/carsApi'
import * as catalogApi from '../api/catalogApi'
import * as usersApi from '../api/usersApi'
import { getAccessToken } from '../lib/tokenStore'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Alert from '../components/ui/Alert'
import Select from '../components/ui/Select'

function formatMoney(value?: number) {
    if (value == null) return '—'
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(value)
    } catch {
        return String(value)
    }
}

export default function CarsPage() {
    const qc = useQueryClient()
    const isLoggedIn = !!getAccessToken()

    const [categoryId, setCategoryId] = useState<number | ''>('')
    const [locationId, setLocationId] = useState<number | ''>('')
    const [isActive, setIsActive] = useState<boolean>(true)

    const categoriesQuery = useQuery({ queryKey: ['carCategories'], queryFn: catalogApi.listCarCategories })
    const locationsQuery = useQuery({ queryKey: ['locations'], queryFn: catalogApi.listLocations })

    const carsQuery = useQuery({
        queryKey: ['cars', categoryId, locationId, isActive],
        queryFn: () =>
            carsApi.listCars({
                categoryId: categoryId === '' ? undefined : categoryId,
                locationId: locationId === '' ? undefined : locationId,
                isActive,
            }),
    })

    const favoritesQuery = useQuery({
        queryKey: ['myFavorites'],
        queryFn: usersApi.getMyFavorites,
        enabled: isLoggedIn,
    })

    const favoriteIds = useMemo(() => {
        const ids = new Set<number>()
        for (const c of favoritesQuery.data ?? []) ids.add(c.id)
        return ids
    }, [favoritesQuery.data])

    const addFavMutation = useMutation({
        mutationFn: (carId: number) => usersApi.addFavorite(carId),
        onSuccess: async () => qc.invalidateQueries({ queryKey: ['myFavorites'] }),
    })

    const removeFavMutation = useMutation({
        mutationFn: (carId: number) => usersApi.removeFavorite(carId),
        onSuccess: async () => qc.invalidateQueries({ queryKey: ['myFavorites'] }),
    })

    return (
        <div className="space-y-6">
            <div className="rounded-3xl border bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight">Find your next ride</h1>
                        <p className="mt-1 text-sm text-gray-600">Browse available vehicles and reserve in seconds.</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/reservations">
                            Reservations
                        </Link>
                        <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/rentals">
                            Rentals
                        </Link>
                        <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/payments">
                            Payments
                        </Link>
                        <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/me">
                            Account
                        </Link>
                        <Link className="rounded-lg bg-black px-3 py-2 text-sm font-medium text-white hover:bg-gray-900" to="/reservations/new">
                            New reservation
                        </Link>
                    </div>
                </div>

                <div className="mt-6 grid gap-3 lg:grid-cols-4">
                    <label className="block">
                        <div className="text-sm font-medium text-gray-700">Category</div>
                        <div className="mt-1">
                            <Select
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}
                            >
                                <option value="">All</option>
                                {categoriesQuery.data?.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </Select>
                        </div>
                    </label>

                    <label className="block">
                        <div className="text-sm font-medium text-gray-700">Location</div>
                        <div className="mt-1">
                            <Select
                                value={locationId}
                                onChange={(e) => setLocationId(e.target.value ? Number(e.target.value) : '')}
                            >
                                <option value="">All</option>
                                {locationsQuery.data?.map((l) => (
                                    <option key={l.id} value={l.id}>
                                        {l.name}
                                    </option>
                                ))}
                            </Select>
                        </div>
                    </label>

                    <label className="flex items-center gap-2 rounded-xl border bg-white px-3 py-3">
                        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                        <span className="text-sm font-medium text-gray-900">Active only</span>
                    </label>

                    <div className="flex items-center justify-end">
                        <Link
                            className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-900 ring-1 ring-gray-200 hover:bg-gray-50"
                            to="/reservations/new"
                        >
                            Reserve by ID
                        </Link>
                    </div>
                </div>
            </div>

            {carsQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}

            {carsQuery.isError && <Alert variant="error">{getErrorMessage(carsQuery.error)}</Alert>}

            {carsQuery.data && carsQuery.data.length === 0 && (
                <Card>
                    <CardBody>
                        <div className="text-sm text-gray-600">No cars match your filters.</div>
                    </CardBody>
                </Card>
            )}

            {carsQuery.data && carsQuery.data.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {carsQuery.data.map((c) => {
                        const isFav = favoriteIds.has(c.id)
                        const favDisabled = !isLoggedIn || addFavMutation.isPending || removeFavMutation.isPending

                        return (
                            <li key={c.id}>
                                <Card className="h-full overflow-hidden">
                                    <div className="relative aspect-[16/9] w-full bg-gray-100">
                                        {c.imageUrl ? (
                                            <img
                                                src={c.imageUrl}
                                                alt={`${c.make ?? ''} ${c.model ?? ''}`.trim() || `Car ${c.id}`}
                                                className="h-full w-full object-cover"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center text-sm text-gray-500">No image</div>
                                        )}
                                    </div>

                                    <CardHeader>
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="text-base font-semibold">
                                                    {c.make ?? 'Car'} {c.model ?? `#${c.id}`}
                                                </div>
                                                <div className="mt-1 text-sm text-gray-600">
                                                    {(c.categoryName ?? (c.categoryId ? `Category ${c.categoryId}` : '—')) +
                                                        ' • ' +
                                                        (c.locationName ?? (c.locationId ? `Location ${c.locationId}` : '—'))}
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                className={
                                                    'rounded-lg px-2 py-1 text-sm ring-1 ring-gray-200 hover:bg-gray-50 disabled:opacity-60 '
                                                }
                                                disabled={favDisabled}
                                                onClick={() => {
                                                    if (!isLoggedIn) return
                                                    if (isFav) removeFavMutation.mutate(c.id)
                                                    else addFavMutation.mutate(c.id)
                                                }}
                                                title={isLoggedIn ? 'Toggle favorite' : 'Login to favorite'}
                                            >
                                                {isFav ? 'Saved' : 'Save'}
                                            </button>
                                        </div>
                                    </CardHeader>

                                    <CardBody className="space-y-4">
                                        <div className="grid gap-2 rounded-xl bg-gray-50 p-3 text-sm">
                                            <div className="flex items-center justify-between">
                                                <span className="text-gray-600">Daily price</span>
                                                <span className="font-medium">{formatMoney(c.dailyPrice ?? c.dailyBasePrice)}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-gray-600">Availability</span>
                                                <span className={c.isActive ? 'font-medium text-green-700' : 'font-medium text-gray-700'}>
                                                    {c.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <Link
                                                className="flex-1 rounded-lg bg-white px-3 py-2 text-center text-sm font-medium text-gray-900 ring-1 ring-gray-200 hover:bg-gray-50"
                                                to={`/cars/${c.id}`}
                                            >
                                                Details
                                            </Link>
                                            <Link
                                                className="flex-1 rounded-lg bg-black px-3 py-2 text-center text-sm font-medium text-white hover:bg-gray-900"
                                                to={`/reservations/new?carId=${c.id}`}
                                            >
                                                Reserve
                                            </Link>
                                        </div>
                                    </CardBody>
                                </Card>
                            </li>
                        )
                    })}
                </ul>
            )}
        </div>
    )
}

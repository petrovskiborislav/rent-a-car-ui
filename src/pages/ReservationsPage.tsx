import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../lib/getErrorMessage'
import * as reservationsApi from '../api/reservationsApi'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'

export default function ReservationsPage() {
    const qc = useQueryClient()

    const listQuery = useQuery({
        queryKey: ['myReservations'],
        queryFn: reservationsApi.listMyReservations,
    })

    const cancelMutation = useMutation({
        mutationFn: (id: number) => reservationsApi.cancelReservation(id),
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ['myReservations'] })
        },
    })

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">My reservations</h1>
                    <div className="mt-1 text-sm text-gray-600">Track, cancel or open the related car.</div>
                </div>
                <div className="flex gap-2">
                    <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/cars">
                        Browse cars
                    </Link>
                    <Link className="rounded-lg bg-black px-3 py-2 text-sm font-medium text-white hover:bg-gray-900" to="/reservations/new">
                        New reservation
                    </Link>
                </div>
            </div>

            {listQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
            {listQuery.isError && <Alert variant="error">{getErrorMessage(listQuery.error)}</Alert>}

            {listQuery.data && listQuery.data.length === 0 && (
                <Card>
                    <CardBody>
                        <div className="text-sm text-gray-600">No reservations yet.</div>
                    </CardBody>
                </Card>
            )}

            {listQuery.data && listQuery.data.length > 0 && (
                <ul className="grid gap-4 lg:grid-cols-2">
                    {listQuery.data.map((r) => (
                        <li key={r.id}>
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="font-medium">Reservation #{r.id}</div>
                                        <div className="text-sm text-gray-600">{r.status ?? '—'}</div>
                                    </div>
                                </CardHeader>
                                <CardBody className="space-y-4">
                                    <div className="grid gap-2 text-sm text-gray-700 sm:grid-cols-2">
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Car</div>
                                            <div className="font-medium">{r.carId}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Dates</div>
                                            <div className="font-medium">
                                                {r.startDate && r.endDate ? `${r.startDate} ? ${r.endDate}` : '—'}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Pickup</div>
                                            <div className="font-medium">{r.pickupLocationId}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Dropoff</div>
                                            <div className="font-medium">{r.dropoffLocationId}</div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <Link
                                            className="flex-1 rounded-lg bg-white px-3 py-2 text-center text-sm font-medium text-gray-900 ring-1 ring-gray-200 hover:bg-gray-50"
                                            to={`/cars/${r.carId}`}
                                        >
                                            View car
                                        </Link>

                                        <Button
                                            className="flex-1"
                                            variant="danger"
                                            type="button"
                                            disabled={cancelMutation.isPending}
                                            onClick={() => cancelMutation.mutate(r.id)}
                                        >
                                            Cancel
                                        </Button>
                                    </div>

                                    {cancelMutation.isError && (
                                        <Alert variant="error">{getErrorMessage(cancelMutation.error)}</Alert>
                                    )}
                                </CardBody>
                            </Card>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

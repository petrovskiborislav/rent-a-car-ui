import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as rentalsApi from '../../api/rentalsApi'
import { getErrorMessage } from '../../lib/getErrorMessage'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'

export default function AdminRentalsPage() {
    const qc = useQueryClient()

    const [status, setStatus] = useState<string>('')
    const [userId, setUserId] = useState<string>('')
    const [reservationId, setReservationId] = useState<string>('')
    const [from, setFrom] = useState<string>('')
    const [to, setTo] = useState<string>('')

    const [createReservationId, setCreateReservationId] = useState<string>('')
    const [startMileage, setStartMileage] = useState<string>('')

    const [closeRentalId, setCloseRentalId] = useState<string>('')
    const [endMileage, setEndMileage] = useState<string>('')

    const listParams = useMemo(() => {
        return {
            status: status || undefined,
            userId: userId.trim() || undefined,
            reservationId: reservationId ? Number(reservationId) : undefined,
            from: from ? new Date(from).toISOString() : undefined,
            to: to ? new Date(to).toISOString() : undefined,
        }
    }, [status, userId, reservationId, from, to])

    const listQuery = useQuery({
        queryKey: ['adminRentals', listParams],
        queryFn: () => rentalsApi.listRentals(listParams),
    })

    const createMutation = useMutation({
        mutationFn: () =>
            rentalsApi.createRental({
                reservationId: Number(createReservationId),
                startMileage: Number(startMileage),
            }),
        onSuccess: async () => {
            setCreateReservationId('')
            setStartMileage('')
            await qc.invalidateQueries({ queryKey: ['adminRentals'] })
        },
    })

    const closeMutation = useMutation({
        mutationFn: () =>
            rentalsApi.closeRental(Number(closeRentalId), {
                endMileage: Number(endMileage),
            }),
        onSuccess: async () => {
            setCloseRentalId('')
            setEndMileage('')
            await qc.invalidateQueries({ queryKey: ['adminRentals'] })
        },
    })

    return (
        <div className="space-y-6">
            <Card>
                <CardBody className="p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h1 className="text-3xl font-semibold tracking-tight">Rentals</h1>
                            <p className="mt-1 text-sm text-gray-600">Create rentals from approved reservations and close returns.</p>
                        </div>
                        <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/admin">
                            Admin home
                        </Link>
                    </div>
                </CardBody>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <div className="font-medium">Create rental</div>
                    </CardHeader>
                    <CardBody className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Reservation ID</div>
                                <Input type="number" min={1} value={createReservationId} onChange={(e) => setCreateReservationId(e.target.value)} />
                            </label>
                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Start mileage</div>
                                <Input type="number" min={0} value={startMileage} onChange={(e) => setStartMileage(e.target.value)} />
                            </label>
                        </div>

                        {createMutation.isError && <Alert variant="error">{getErrorMessage(createMutation.error)}</Alert>}

                        <Button
                            className="w-full"
                            type="button"
                            disabled={!createReservationId || !startMileage || createMutation.isPending}
                            onClick={() => createMutation.mutate()}
                        >
                            {createMutation.isPending ? 'Creating…' : 'Create rental'}
                        </Button>
                    </CardBody>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="font-medium">Close rental</div>
                    </CardHeader>
                    <CardBody className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Rental ID</div>
                                <Input type="number" min={1} value={closeRentalId} onChange={(e) => setCloseRentalId(e.target.value)} />
                            </label>
                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">End mileage</div>
                                <Input type="number" min={0} value={endMileage} onChange={(e) => setEndMileage(e.target.value)} />
                            </label>
                        </div>

                        {closeMutation.isError && <Alert variant="error">{getErrorMessage(closeMutation.error)}</Alert>}

                        <Button
                            className="w-full"
                            type="button"
                            disabled={!closeRentalId || !endMileage || closeMutation.isPending}
                            onClick={() => closeMutation.mutate()}
                        >
                            {closeMutation.isPending ? 'Closing…' : 'Close rental'}
                        </Button>
                    </CardBody>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <div className="font-medium">Filters</div>
                </CardHeader>
                <CardBody>
                    <div className="grid gap-3 sm:grid-cols-5">
                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Status</div>
                            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                                <option value="">All</option>
                                <option value="Open">Open</option>
                                <option value="Closed">Closed</option>
                            </Select>
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">User ID</div>
                            <Input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="guid…" />
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Reservation ID</div>
                            <Input value={reservationId} onChange={(e) => setReservationId(e.target.value)} type="number" min={1} />
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">From</div>
                            <Input value={from} onChange={(e) => setFrom(e.target.value)} type="datetime-local" />
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">To</div>
                            <Input value={to} onChange={(e) => setTo(e.target.value)} type="datetime-local" />
                        </label>
                    </div>
                </CardBody>
            </Card>

            {listQuery.isError && <Alert variant="error">{getErrorMessage(listQuery.error)}</Alert>}

            <Card>
                <CardHeader>
                    <div className="font-medium">Results</div>
                </CardHeader>
                <CardBody>
                    {listQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}

                    {listQuery.data && listQuery.data.length === 0 && <div className="text-sm text-gray-600">No rentals found.</div>}

                    {listQuery.data && listQuery.data.length > 0 && (
                        <div className="overflow-auto">
                            <table className="w-full min-w-[900px] table-auto border-separate border-spacing-0 text-sm">
                                <thead>
                                    <tr className="text-left text-gray-600">
                                        <th className="border-b px-3 py-2">ID</th>
                                        <th className="border-b px-3 py-2">Status</th>
                                        <th className="border-b px-3 py-2">Reservation</th>
                                        <th className="border-b px-3 py-2">User</th>
                                        <th className="border-b px-3 py-2">Start mileage</th>
                                        <th className="border-b px-3 py-2">End mileage</th>
                                        <th className="border-b px-3 py-2">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {listQuery.data.map((r) => (
                                        <tr key={r.id}>
                                            <td className="border-b px-3 py-2">{r.id}</td>
                                            <td className="border-b px-3 py-2">{r.status ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{r.reservationId ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{r.userId ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{r.startMileage ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{r.endMileage ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{r.total ?? '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardBody>
            </Card>
        </div>
    )
}

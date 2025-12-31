import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import * as reservationsApi from '../../api/reservationsApi'
import { getErrorMessage } from '../../lib/getErrorMessage'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'

export default function AdminReservationsPage() {
    const qc = useQueryClient()

    const [status, setStatus] = useState<string>('')
    const [userId, setUserId] = useState<string>('')
    const [carId, setCarId] = useState<string>('')
    const [from, setFrom] = useState<string>('')
    const [to, setTo] = useState<string>('')

    const params = useMemo(() => {
        return {
            status: status || undefined,
            userId: userId.trim() || undefined,
            carId: carId ? Number(carId) : undefined,
            from: from ? new Date(from).toISOString() : undefined,
            to: to ? new Date(to).toISOString() : undefined,
        }
    }, [status, userId, carId, from, to])

    const listQuery = useQuery({
        queryKey: ['adminReservations', params],
        queryFn: () => reservationsApi.listReservations(params),
    })

    const approveMutation = useMutation({
        mutationFn: (id: number) => reservationsApi.approveReservation(id),
        onSuccess: async () => qc.invalidateQueries({ queryKey: ['adminReservations'] }),
    })

    const rejectMutation = useMutation({
        mutationFn: (id: number) => reservationsApi.rejectReservation(id),
        onSuccess: async () => qc.invalidateQueries({ queryKey: ['adminReservations'] }),
    })

    return (
        <div className="space-y-6">
            <Card>
                <CardBody className="p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h1 className="text-3xl font-semibold tracking-tight">Reservations</h1>
                            <p className="mt-1 text-sm text-gray-600">Review and approve requests.</p>
                        </div>
                        <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/admin">
                            Admin home
                        </Link>
                    </div>
                </CardBody>
            </Card>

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
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Cancelled">Cancelled</option>
                            </Select>
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">User ID</div>
                            <Input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="guid…" />
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Car ID</div>
                            <Input value={carId} onChange={(e) => setCarId(e.target.value)} type="number" min={1} />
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

            {listQuery.isError && <Alert variant="error" title="Failed">{getErrorMessage(listQuery.error)}</Alert>}

            <Card>
                <CardHeader>
                    <div className="font-medium">Results</div>
                </CardHeader>
                <CardBody>
                    {listQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}

                    {listQuery.data && listQuery.data.length === 0 && <div className="text-sm text-gray-600">No reservations found.</div>}

                    {listQuery.data && listQuery.data.length > 0 && (
                        <div className="overflow-auto">
                            <table className="w-full min-w-[800px] table-auto border-separate border-spacing-0 text-sm">
                                <thead>
                                    <tr className="text-left text-gray-600">
                                        <th className="border-b px-3 py-2">ID</th>
                                        <th className="border-b px-3 py-2">Status</th>
                                        <th className="border-b px-3 py-2">User</th>
                                        <th className="border-b px-3 py-2">Car</th>
                                        <th className="border-b px-3 py-2">Start</th>
                                        <th className="border-b px-3 py-2">End</th>
                                        <th className="border-b px-3 py-2">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {listQuery.data.map((r) => (
                                        <tr key={r.id}>
                                            <td className="border-b px-3 py-2">{r.id}</td>
                                            <td className="border-b px-3 py-2">{r.status ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{r.userId ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{r.carId ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{r.startDate ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{r.endDate ?? '—'}</td>
                                            <td className="border-b px-3 py-2">
                                                <div className="flex gap-2">
                                                    <Button variant="secondary" type="button" disabled={approveMutation.isPending} onClick={() => approveMutation.mutate(r.id)}>
                                                        Approve
                                                    </Button>
                                                    <Button variant="danger" type="button" disabled={rejectMutation.isPending} onClick={() => rejectMutation.mutate(r.id)}>
                                                        Reject
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {(approveMutation.isError || rejectMutation.isError) && (
                        <Alert variant="error" className="mt-3">
                            {getErrorMessage((approveMutation.error ?? rejectMutation.error) as unknown)}
                        </Alert>
                    )}
                </CardBody>
            </Card>
        </div>
    )
}

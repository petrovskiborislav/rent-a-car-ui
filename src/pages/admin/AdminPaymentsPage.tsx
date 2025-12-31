import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as paymentsApi from '../../api/paymentsApi'
import { getErrorMessage } from '../../lib/getErrorMessage'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'

export default function AdminPaymentsPage() {
    const qc = useQueryClient()

    const [status, setStatus] = useState<string>('')
    const [method, setMethod] = useState<string>('')
    const [userId, setUserId] = useState<string>('')
    const [rentalId, setRentalId] = useState<string>('')
    const [from, setFrom] = useState<string>('')
    const [to, setTo] = useState<string>('')

    const params = useMemo(() => {
        return {
            status: status || undefined,
            method: method || undefined,
            userId: userId.trim() || undefined,
            rentalId: rentalId ? Number(rentalId) : undefined,
            from: from ? new Date(from).toISOString() : undefined,
            to: to ? new Date(to).toISOString() : undefined,
        }
    }, [status, method, userId, rentalId, from, to])

    const listQuery = useQuery({
        queryKey: ['adminPayments', params],
        queryFn: () => paymentsApi.listPayments(params),
    })

    const payMutation = useMutation({
        mutationFn: (rid: number) => paymentsApi.payPaymentByRental(rid),
        onSuccess: async (updated) => {
            qc.setQueryData(['paymentByRental', updated.rentalId], updated)
            await qc.invalidateQueries({ queryKey: ['adminPayments'] })
        },
    })

    return (
        <div className="space-y-6">
            <Card>
                <CardBody className="p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h1 className="text-3xl font-semibold tracking-tight">Payments</h1>
                            <p className="mt-1 text-sm text-gray-600">Track and reconcile payments.</p>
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
                    <div className="grid gap-3 sm:grid-cols-6">
                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Status</div>
                            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                                <option value="">All</option>
                                <option value="Pending">Pending</option>
                                <option value="Paid">Paid</option>
                            </Select>
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Method</div>
                            <Input value={method} onChange={(e) => setMethod(e.target.value)} placeholder="Card…" />
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">User ID</div>
                            <Input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="guid…" />
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Rental ID</div>
                            <Input value={rentalId} onChange={(e) => setRentalId(e.target.value)} type="number" min={1} />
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

                    {listQuery.data && listQuery.data.length === 0 && <div className="text-sm text-gray-600">No payments found.</div>}

                    {listQuery.data && listQuery.data.length > 0 && (
                        <div className="overflow-auto">
                            <table className="w-full min-w-[900px] table-auto border-separate border-spacing-0 text-sm">
                                <thead>
                                    <tr className="text-left text-gray-600">
                                        <th className="border-b px-3 py-2">ID</th>
                                        <th className="border-b px-3 py-2">Rental</th>
                                        <th className="border-b px-3 py-2">Status</th>
                                        <th className="border-b px-3 py-2">Method</th>
                                        <th className="border-b px-3 py-2">Amount</th>
                                        <th className="border-b px-3 py-2">Created</th>
                                        <th className="border-b px-3 py-2">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {listQuery.data.map((p) => (
                                        <tr key={p.id}>
                                            <td className="border-b px-3 py-2">{p.id}</td>
                                            <td className="border-b px-3 py-2">{p.rentalId}</td>
                                            <td className="border-b px-3 py-2">{p.status ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{p.method ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{p.amount ?? '—'}</td>
                                            <td className="border-b px-3 py-2">{p.createdAt ?? '—'}</td>
                                            <td className="border-b px-3 py-2">
                                                <Button variant="secondary" type="button" disabled={payMutation.isPending} onClick={() => payMutation.mutate(p.rentalId)}>
                                                    Mark paid
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {payMutation.isError && (
                        <Alert variant="error" className="mt-3">
                            {getErrorMessage(payMutation.error)}
                        </Alert>
                    )}
                </CardBody>
            </Card>
        </div>
    )
}

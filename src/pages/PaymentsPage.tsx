import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getErrorMessage } from '../lib/getErrorMessage'
import * as paymentsApi from '../api/paymentsApi'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'

function formatMoney(value?: number) {
    if (value == null) return '—'
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(value)
    } catch {
        return String(value)
    }
}

export default function PaymentsPage() {
    const qc = useQueryClient()
    const [sp] = useSearchParams()
    const initialRentalId = Number(sp.get('rentalId') ?? '')

    const [filterStatus, setFilterStatus] = useState<string>('')
    const [from, setFrom] = useState<string>('')
    const [to, setTo] = useState<string>('')

    const paymentsQuery = useQuery({
        queryKey: ['myPayments', filterStatus, from, to],
        queryFn: () =>
            paymentsApi.listMyPayments({
                status: filterStatus || undefined,
                from: from ? new Date(from).toISOString() : undefined,
                to: to ? new Date(to).toISOString() : undefined,
            }),
    })

    const paymentByRentalQuery = useQuery({
        queryKey: ['myPaymentByRental', initialRentalId],
        queryFn: () => paymentsApi.getMyPaymentByRental(initialRentalId),
        enabled: Number.isFinite(initialRentalId) && initialRentalId > 0,
    })

    const payMutation = useMutation({
        mutationFn: (rentalId: number) => paymentsApi.payMyPaymentByRental(rentalId),
        onSuccess: async (updated) => {
            qc.setQueryData(['myPaymentByRental', updated.rentalId], updated)
            await qc.invalidateQueries({ queryKey: ['myPayments'] })
        },
    })

    const selectedPayment = useMemo(() => {
        if (paymentByRentalQuery.data) return paymentByRentalQuery.data
        if (!initialRentalId) return null
        return null
    }, [paymentByRentalQuery.data, initialRentalId])

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
                    <div className="mt-1 text-sm text-gray-600">Review payment history and complete pending payments.</div>
                </div>
                <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/cars">
                    Browse cars
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <div className="font-medium">Filters</div>
                </CardHeader>
                <CardBody>
                    <div className="grid gap-3 sm:grid-cols-3">
                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Status</div>
                            <div className="mt-1">
                                <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                                    <option value="">All</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Paid">Paid</option>
                                </Select>
                            </div>
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">From</div>
                            <div className="mt-1">
                                <Input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} />
                            </div>
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">To</div>
                            <div className="mt-1">
                                <Input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} />
                            </div>
                        </label>
                    </div>
                </CardBody>
            </Card>

            {selectedPayment && (
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                            <div className="font-medium">Payment for rental #{selectedPayment.rentalId}</div>
                            <div className="text-sm text-gray-600">{selectedPayment.status ?? '—'}</div>
                        </div>
                    </CardHeader>
                    <CardBody className="space-y-3">
                        <div className="rounded-xl bg-gray-50 p-4">
                            <div className="text-xs font-medium text-gray-600">Amount</div>
                            <div className="mt-1 text-xl font-semibold">{formatMoney(selectedPayment.amount)}</div>
                        </div>

                        <Button type="button" disabled={payMutation.isPending} onClick={() => payMutation.mutate(selectedPayment.rentalId)}>
                            Mark as paid
                        </Button>

                        {payMutation.isError && <Alert variant="error">{getErrorMessage(payMutation.error)}</Alert>}
                    </CardBody>
                </Card>
            )}

            {paymentsQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
            {paymentsQuery.isError && <Alert variant="error">{getErrorMessage(paymentsQuery.error)}</Alert>}

            {paymentsQuery.data && paymentsQuery.data.length === 0 && (
                <Card>
                    <CardBody>
                        <div className="text-sm text-gray-600">No payments.</div>
                    </CardBody>
                </Card>
            )}

            {paymentsQuery.data && paymentsQuery.data.length > 0 && (
                <ul className="grid gap-4 lg:grid-cols-2">
                    {paymentsQuery.data.map((p) => (
                        <li key={p.id}>
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="font-medium">Payment #{p.id}</div>
                                        <div className="text-sm text-gray-600">{p.status ?? '—'}</div>
                                    </div>
                                </CardHeader>
                                <CardBody>
                                    <div className="grid gap-2 text-sm text-gray-700 sm:grid-cols-2">
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Rental</div>
                                            <div className="font-medium">{p.rentalId}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Amount</div>
                                            <div className="font-medium">{formatMoney(p.amount)}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Method</div>
                                            <div className="font-medium">{p.method ?? '—'}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Created</div>
                                            <div className="font-medium">{p.createdAt ?? '—'}</div>
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

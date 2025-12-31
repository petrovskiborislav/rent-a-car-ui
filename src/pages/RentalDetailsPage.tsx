import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getErrorMessage } from '../lib/getErrorMessage'
import * as rentalsApi from '../api/rentalsApi'
import * as catalogApi from '../api/catalogApi'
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

export default function RentalDetailsPage() {
    const qc = useQueryClient()
    const params = useParams()
    const rentalId = useMemo(() => Number(params.id), [params.id])

    const [extraServiceId, setExtraServiceId] = useState<number>(0)
    const [quantity, setQuantity] = useState<number>(1)

    const detailsQuery = useQuery({
        queryKey: ['myRentalDetails', rentalId],
        queryFn: () => rentalsApi.getMyRentalDetails(rentalId),
        enabled: Number.isFinite(rentalId) && rentalId > 0,
    })

    const extrasQuery = useQuery({
        queryKey: ['extraServices'],
        queryFn: catalogApi.listExtraServices,
    })

    const addMutation = useMutation({
        mutationFn: () => rentalsApi.addExtraToMyRental(rentalId, { extraServiceId, quantity }),
        onSuccess: async (updated) => {
            qc.setQueryData(['myRentalDetails', rentalId], updated)
        },
    })

    const removeMutation = useMutation({
        mutationFn: (id: number) => rentalsApi.removeExtraFromMyRental(rentalId, id),
        onSuccess: async (updated) => {
            qc.setQueryData(['myRentalDetails', rentalId], updated)
        },
    })

    if (!Number.isFinite(rentalId) || rentalId <= 0) {
        return (
            <Card>
                <CardBody>Invalid rental id.</CardBody>
            </Card>
        )
    }

    const details = detailsQuery.data
    const total = details?.breakdown?.total ?? details?.total

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Rental #{rentalId}</h1>
                    <div className="mt-1 text-sm text-gray-600">Manage extras and view totals.</div>
                </div>
                <div className="flex gap-2">
                    <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/rentals">
                        Back
                    </Link>
                    <Link
                        className="rounded-lg bg-black px-3 py-2 text-sm font-medium text-white hover:bg-gray-900"
                        to={`/payments?rentalId=${rentalId}`}
                    >
                        Payment
                    </Link>
                </div>
            </div>

            {detailsQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
            {detailsQuery.isError && <Alert variant="error">{getErrorMessage(detailsQuery.error)}</Alert>}

            {details && (
                <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
                    <div className="space-y-4">
                        <Card>
                            <CardHeader>
                                <div className="font-medium">Overview</div>
                            </CardHeader>
                            <CardBody>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="rounded-xl bg-gray-50 p-4">
                                        <div className="text-xs font-medium text-gray-600">Status</div>
                                        <div className="mt-1 text-lg font-semibold text-gray-900">{details.status ?? '—'}</div>
                                    </div>

                                    <div className="rounded-xl bg-gray-50 p-4">
                                        <div className="text-xs font-medium text-gray-600">Total</div>
                                        <div className="mt-1 text-lg font-semibold text-gray-900">{formatMoney(total)}</div>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>

                        <Card>
                            <CardHeader>
                                <div className="font-medium">Extras</div>
                            </CardHeader>
                            <CardBody className="space-y-4">
                                {details.extras?.length ? (
                                    <ul className="space-y-2">
                                        {details.extras.map((e) => (
                                            <li key={e.extraServiceId} className="flex items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">{e.name ?? `Extra ${e.extraServiceId}`}</div>
                                                    <div className="mt-1 text-xs text-gray-600">Qty: {e.quantity}</div>
                                                </div>
                                                <Button
                                                    variant="danger"
                                                    type="button"
                                                    disabled={removeMutation.isPending}
                                                    onClick={() => removeMutation.mutate(e.extraServiceId)}
                                                >
                                                    Remove
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="text-sm text-gray-600">No extras added.</div>
                                )}

                                {(addMutation.isError || removeMutation.isError) && (
                                    <Alert variant="error">{getErrorMessage((addMutation.error ?? removeMutation.error) as unknown)}</Alert>
                                )}
                            </CardBody>
                        </Card>
                    </div>

                    <div className="lg:sticky lg:top-24">
                        <Card>
                            <CardHeader>
                                <div className="font-medium">Add extra</div>
                                <div className="mt-1 text-sm text-gray-600">Upsell services for this rental.</div>
                            </CardHeader>
                            <CardBody className="space-y-3">
                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">Extra</div>
                                    <div className="mt-1">
                                        <Select
                                            value={extraServiceId || ''}
                                            onChange={(e) => setExtraServiceId(Number(e.target.value || 0))}
                                        >
                                            <option value="">Select</option>
                                            {extrasQuery.data?.map((x) => (
                                                <option key={x.id} value={x.id}>
                                                    {x.name}
                                                </option>
                                            ))}
                                        </Select>
                                    </div>
                                </label>

                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">Quantity</div>
                                    <div className="mt-1">
                                        <Input
                                            type="number"
                                            min={1}
                                            value={quantity}
                                            onChange={(e) => setQuantity(Number(e.target.value || 1))}
                                        />
                                    </div>
                                </label>

                                <Button
                                    className="w-full"
                                    type="button"
                                    disabled={extraServiceId <= 0 || addMutation.isPending}
                                    onClick={() => addMutation.mutate()}
                                >
                                    {addMutation.isPending ? 'Adding…' : 'Add extra'}
                                </Button>

                                {extrasQuery.isError && <Alert variant="error">{getErrorMessage(extrasQuery.error)}</Alert>}
                            </CardBody>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    )
}

import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getErrorMessage } from '../lib/getErrorMessage'
import * as rentalsApi from '../api/rentalsApi'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Alert from '../components/ui/Alert'

export default function RentalsPage() {
    const listQuery = useQuery({
        queryKey: ['myRentals'],
        queryFn: rentalsApi.listMyRentals,
    })

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">My rentals</h1>
                    <div className="mt-1 text-sm text-gray-600">Open a rental to see mileage, totals and status.</div>
                </div>
                <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/cars">
                    Browse cars
                </Link>
            </div>

            {listQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
            {listQuery.isError && <Alert variant="error">{getErrorMessage(listQuery.error)}</Alert>}

            {listQuery.data && listQuery.data.length === 0 && (
                <Card>
                    <CardBody>
                        <div className="text-sm text-gray-600">No rentals yet.</div>
                    </CardBody>
                </Card>
            )}

            {listQuery.data && listQuery.data.length > 0 && (
                <ul className="grid gap-4 lg:grid-cols-2">
                    {listQuery.data.map((r) => (
                        <li key={r.id}>
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div className="font-medium">Rental #{r.id}</div>
                                        <div className="text-sm text-gray-600">{r.status ?? '—'}</div>
                                    </div>
                                </CardHeader>
                                <CardBody className="space-y-3">
                                    <Link
                                        className="inline-flex w-full items-center justify-center rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-900"
                                        to={`/rentals/${r.id}`}
                                    >
                                        Open rental
                                    </Link>
                                </CardBody>
                            </Card>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

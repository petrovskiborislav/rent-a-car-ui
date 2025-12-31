import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getMe } from '../api/usersApi'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Alert from '../components/ui/Alert'

export default function MePage() {
    const meQuery = useQuery({
        queryKey: ['me'],
        queryFn: getMe,
    })

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Account</h1>
                    <div className="mt-1 text-sm text-gray-600">Your profile details.</div>
                </div>
                <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/cars">
                    Browse cars
                </Link>
            </div>

            {meQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
            {meQuery.isError && <Alert variant="error">{(meQuery.error as Error).message}</Alert>}

            {meQuery.data && (
                <Card>
                    <CardHeader>
                        <div className="font-medium">Profile</div>
                    </CardHeader>
                    <CardBody>
                        <pre className="overflow-auto rounded-xl bg-gray-50 p-4 text-sm text-gray-800">
                            {JSON.stringify(meQuery.data, null, 2)}
                        </pre>
                    </CardBody>
                </Card>
            )}
        </div>
    )
}

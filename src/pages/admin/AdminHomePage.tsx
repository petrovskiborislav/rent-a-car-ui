import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'

const tiles = [
    {
        title: 'Setup: Catalog',
        desc: 'Locations, categories, tariff plans and extras.',
        to: '/admin/catalog?tab=locations',
    },
    {
        title: 'Setup: Cars',
        desc: 'Add vehicles, set base price, location and image.',
        to: '/admin/cars',
    },
    {
        title: 'Operations: Reservations',
        desc: 'Review and approve pending reservations.',
        to: '/admin/reservations',
    },
    {
        title: 'Operations: Rentals',
        desc: 'Create rentals and close returns.',
        to: '/admin/rentals',
    },
    {
        title: 'Operations: Payments',
        desc: 'View payments and mark them as paid.',
        to: '/admin/payments',
    },
] as const

export default function AdminHomePage() {
    return (
        <div className="space-y-6">
            <Card>
                <CardBody className="p-6">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h1 className="text-3xl font-semibold tracking-tight">Admin dashboard</h1>
                            <p className="mt-1 text-sm text-gray-600">Back-office tools for staff (Admin/Employee).</p>
                        </div>
                        <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/cars">
                            Browse site
                        </Link>
                    </div>
                </CardBody>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {tiles.map((t) => (
                    <Card key={t.to} className="h-full">
                        <CardHeader>
                            <div className="font-medium">{t.title}</div>
                        </CardHeader>
                        <CardBody className="flex h-full flex-col justify-between gap-4">
                            <div className="text-sm text-gray-600">{t.desc}</div>
                            <Link className="rounded-lg bg-black px-4 py-2 text-center text-sm font-medium text-white hover:bg-gray-900" to={t.to}>
                                Open
                            </Link>
                        </CardBody>
                    </Card>
                ))}
            </div>
        </div>
    )
}

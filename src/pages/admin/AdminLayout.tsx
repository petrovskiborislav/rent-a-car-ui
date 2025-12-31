import { Link, Outlet, useLocation } from 'react-router-dom'

const setupItems = [
    { to: '/admin/catalog?tab=locations', label: 'Locations' },
    { to: '/admin/catalog?tab=categories', label: 'Categories' },
    { to: '/admin/cars', label: 'Cars' },
    { to: '/admin/catalog?tab=tariffs', label: 'Tariff plans' },
    { to: '/admin/catalog?tab=extras', label: 'Extras' },
] as const

const opsItems = [
    { to: '/admin/reservations', label: 'Reservations' },
    { to: '/admin/rentals', label: 'Rentals' },
    { to: '/admin/payments', label: 'Payments' },
] as const

function isActive(currentPath: string, currentSearch: string, to: string) {
    if (to === '/admin') return currentPath === '/admin'

    const toUrl = new URL(to, window.location.origin)
    const toPath = toUrl.pathname

    const toTab = toUrl.searchParams.get('tab')
    if (toTab) {
        const currentTab = new URLSearchParams(currentSearch).get('tab')
        return currentPath === toPath && currentTab === toTab
    }

    return currentPath === toPath || currentPath.startsWith(toPath + '/')
}

export default function AdminLayout() {
    const location = useLocation()

    return (
        <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
            <aside className="lg:sticky lg:top-24 lg:self-start">
                <div className="rounded-2xl border bg-white p-2 shadow-sm">
                    <div className="mt-1">
                        <Link
                            to="/admin"
                            className={
                                isActive(location.pathname, location.search, '/admin')
                                    ? 'block rounded-xl bg-black px-4 py-3 text-base font-semibold text-white'
                                    : 'block rounded-xl px-4 py-3 text-base font-semibold text-gray-900 hover:bg-gray-50'
                            }
                        >
                            Dashboard
                        </Link>
                    </div>

                    <div className="mt-5 px-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Setup</div>
                    <div className="mt-2 space-y-1">
                        {setupItems.map((it) => {
                            const active = isActive(location.pathname, location.search, it.to)
                            return (
                                <Link
                                    key={it.to}
                                    to={it.to}
                                    className={
                                        active
                                            ? 'block rounded-xl bg-black px-3 py-2 text-sm font-medium text-white'
                                            : 'block rounded-xl px-3 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50'
                                    }
                                >
                                    {it.label}
                                </Link>
                            )
                        })}
                    </div>

                    <div className="mt-4 px-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Operations</div>
                    <div className="mt-2 space-y-1">
                        {opsItems.map((it) => {
                            const active = isActive(location.pathname, location.search, it.to)
                            return (
                                <Link
                                    key={it.to}
                                    to={it.to}
                                    className={
                                        active
                                            ? 'block rounded-xl bg-black px-3 py-2 text-sm font-medium text-white'
                                            : 'block rounded-xl px-3 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50'
                                    }
                                >
                                    {it.label}
                                </Link>
                            )
                        })}
                    </div>
                </div>
            </aside>

            <section className="min-w-0">
                <Outlet />
            </section>
        </div>
    )
}

import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import RequireAuth from './components/RequireAuth'
import RequireRole from './components/RequireRole'
import RequireNotRole from './components/RequireNotRole'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CarsPage from './pages/CarsPage'
import MePage from './pages/MePage'
import CarDetailsPage from './pages/CarDetailsPage'
import CreateReservationPage from './pages/CreateReservationPage'
import ReservationsPage from './pages/ReservationsPage'
import RentalsPage from './pages/RentalsPage'
import RentalDetailsPage from './pages/RentalDetailsPage'
import PaymentsPage from './pages/PaymentsPage'
import AdminHomePage from './pages/admin/AdminHomePage'
import AdminReservationsPage from './pages/admin/AdminReservationsPage'
import AdminRentalsPage from './pages/admin/AdminRentalsPage'
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage'
import AdminCatalogPage from './pages/admin/AdminCatalogPage'
import AdminLayout from './pages/admin/AdminLayout'
import AdminCarsPage from './pages/admin/AdminCarsPage'
import './App.css'
import { clearAccessToken, getAccessToken } from './lib/tokenStore'
import { getRoles, isTokenExpired } from './lib/jwt'

function App() {
    const location = useLocation()
    const navigate = useNavigate()
    const isAuthPage = location.pathname === '/login' || location.pathname === '/register'
    const isAdminArea = location.pathname === '/admin' || location.pathname.startsWith('/admin/')
    const token = getAccessToken()
    const isLoggedIn = !!token

    const roles = token && !isTokenExpired(token) ? getRoles(token) : []
    const isStaff = roles.some((r) => ['admin', 'employee'].includes(r.toLowerCase()))

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white text-gray-900">
            <header className="sticky top-0 z-10 w-full border-b bg-white/80 backdrop-blur">
                <div className="mx-auto flex w-full items-center justify-between px-4 py-3">
                    <Link to="/cars" className="flex items-center gap-2 font-semibold tracking-tight">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">R</span>
                        <span>Rent-a-car</span>
                    </Link>

                    <nav className="flex items-center gap-3 text-sm">
                        {!isAuthPage && (
                            <>
                                {!isStaff && (
                                    <>
                                        <Link className="rounded px-2 py-1 hover:bg-gray-100" to="/cars">
                                            Cars
                                        </Link>
                                        <Link className="rounded px-2 py-1 hover:bg-gray-100" to="/me">
                                            Me
                                        </Link>
                                    </>
                                )}

                                {isStaff && (
                                    <Link className="rounded px-2 py-1 hover:bg-gray-100" to="/admin">
                                        Admin
                                    </Link>
                                )}
                            </>
                        )}

                        {isLoggedIn ? (
                            <button
                                className="rounded bg-white px-3 py-1.5 text-gray-900 ring-1 ring-gray-200 hover:bg-gray-50"
                                onClick={() => {
                                    clearAccessToken()
                                    navigate('/login')
                                }}
                                type="button"
                            >
                                Logout
                            </button>
                        ) : isAuthPage ? null : (
                            <Link className="rounded bg-black px-3 py-1.5 text-white hover:bg-gray-900" to="/login">
                                Login
                            </Link>
                        )}
                    </nav>
                </div>
            </header>

            <main
                className={
                    isAuthPage
                        ? 'flex min-h-[calc(100vh-57px)] items-center justify-center px-4 py-10'
                        : isAdminArea
                          ? 'w-full px-4 py-10'
                          : 'mx-auto w-full max-w-7xl px-4 py-10'
                }
            >
                <Routes>
                    <Route path="/" element={<Navigate to={isStaff ? '/admin' : '/cars'} replace />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    <Route element={<RequireNotRole roles={['Admin', 'Employee']} redirectTo="/admin" />}>
                        <Route path="/cars" element={<CarsPage />} />
                        <Route path="/cars/:id" element={<CarDetailsPage />} />

                        <Route element={<RequireAuth />}>
                            <Route path="/me" element={<MePage />} />
                            <Route path="/reservations" element={<ReservationsPage />} />
                            <Route path="/reservations/new" element={<CreateReservationPage />} />
                            <Route path="/rentals" element={<RentalsPage />} />
                            <Route path="/rentals/:id" element={<RentalDetailsPage />} />
                            <Route path="/payments" element={<PaymentsPage />} />
                        </Route>
                    </Route>

                    <Route element={<RequireRole roles={['Admin', 'Employee']} />}>
                        <Route path="/admin" element={<AdminLayout />}>
                            <Route index element={<AdminHomePage />} />
                            <Route path="catalog" element={<AdminCatalogPage />} />
                            <Route path="cars" element={<AdminCarsPage />} />
                            <Route path="reservations" element={<AdminReservationsPage />} />
                            <Route path="rentals" element={<AdminRentalsPage />} />
                            <Route path="payments" element={<AdminPaymentsPage />} />
                        </Route>
                    </Route>

                    <Route path="*" element={<div className="rounded border bg-white p-6">Not found</div>} />
                </Routes>
            </main>
        </div>
    )
}

export default App

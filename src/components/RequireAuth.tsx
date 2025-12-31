import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getAccessToken } from '../lib/tokenStore'

export default function RequireAuth() {
    const token = getAccessToken()
    const location = useLocation()

    if (!token) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />
    }

    return <Outlet />
}

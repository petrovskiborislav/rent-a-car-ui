import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getAccessToken } from '../lib/tokenStore'
import { getRoles, isTokenExpired } from '../lib/jwt'

type Props = {
    roles: string[]
}

export default function RequireRole({ roles }: Props) {
    const token = getAccessToken()
    const location = useLocation()

    if (!token || isTokenExpired(token)) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />
    }

    const userRoles = getRoles(token)
    const ok = roles.some((required) => userRoles.some((r) => r.toLowerCase() === required.toLowerCase()))

    if (!ok) {
        return <Navigate to="/cars" replace />
    }

    return <Outlet />
}

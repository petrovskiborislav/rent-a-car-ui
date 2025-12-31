import { Navigate, Outlet } from 'react-router-dom'
import { getAccessToken } from '../lib/tokenStore'
import { getRoles, isTokenExpired } from '../lib/jwt'

type Props = {
    roles: string[]
    redirectTo: string
}

export default function RequireNotRole({ roles, redirectTo }: Props) {
    const token = getAccessToken()

    if (!token || isTokenExpired(token)) return <Outlet />

    const userRoles = getRoles(token)
    const hasBlockedRole = roles.some((blocked) => userRoles.some((r) => r.toLowerCase() === blocked.toLowerCase()))

    if (hasBlockedRole) {
        return <Navigate to={redirectTo} replace />
    }

    return <Outlet />
}

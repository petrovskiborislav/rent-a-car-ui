import { jwtDecode } from "jwt-decode";

const RoleClaimUri = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";


export type JwtClaims = {
    sub: string; // user id as string
    email?: string;
    fullName?: string;
    exp?: number; // unix seconds
    role?: string | string[]; // depends on how the token was issued
    [RoleClaimUri]?: string | string[];
};

export function decodeJwt(token: string): JwtClaims {
    return jwtDecode<JwtClaims>(token);
}

export function isTokenExpired(token: string): boolean {
    const { exp } = decodeJwt(token);
    if (!exp) return false;
    return Date.now() >= exp * 1000;
}

export function getUserIdFromToken(token: string): number | null {
    const { sub } = decodeJwt(token);
    const id = Number.parseInt(sub, 10);
    return Number.isFinite(id) ? id : null;
}

export function getRoles(token: string): string[] {
    const claims = decodeJwt(token);

    const raw =
        claims[RoleClaimUri] ??
        claims.role;

    if (!raw) return [];
    return Array.isArray(raw) ? raw : [raw];
}

export function hasRole(token: string, role: string): boolean {
    return getRoles(token).some((r) => r.toLowerCase() === role.toLowerCase());
}

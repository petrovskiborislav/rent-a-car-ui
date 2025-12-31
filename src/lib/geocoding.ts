export type ReverseGeocodeResult = {
    displayName: string
    raw: unknown
}

export async function reverseGeocodeOSM(params: {
    latitude: number
    longitude: number
    signal?: AbortSignal
}): Promise<ReverseGeocodeResult> {
    const url = new URL('https://nominatim.openstreetmap.org/reverse')
    url.searchParams.set('format', 'jsonv2')
    url.searchParams.set('lat', String(params.latitude))
    url.searchParams.set('lon', String(params.longitude))

    const res = await fetch(url.toString(), {
        method: 'GET',
        signal: params.signal,
        headers: {
            // Nominatim usage policy requires a valid UA identifying the app.
            // Browsers forbid setting the User-Agent header, so we send a Referer and a custom header instead.
            // For production you should proxy this request through your backend.
            'Accept': 'application/json',
            'X-Requested-With': 'rent-a-car-ui',
        },
    })

    if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(text || `Reverse geocoding failed (${res.status})`)
    }

    const json = (await res.json()) as { display_name?: string }
    return {
        displayName: json.display_name ?? '',
        raw: json,
    }
}

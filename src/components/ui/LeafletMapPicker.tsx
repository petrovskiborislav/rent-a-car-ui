import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import type { LatLngLiteral, LeafletMouseEvent } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useMemo, useState } from 'react'

// Fix default marker icons in bundlers (Vite)
import marker2x from 'leaflet/dist/images/marker-icon-2x.png'
import marker from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

L.Icon.Default.mergeOptions({
    iconRetinaUrl: marker2x,
    iconUrl: marker,
    shadowUrl: markerShadow,
})

type Props = {
    latitude?: number
    longitude?: number
    onChange: (coords: { latitude: number; longitude: number }) => void
    heightClassName?: string
    zoom?: number
}

function round6(n: number) {
    return Number(n.toFixed(6))
}

function LocateButton({ onPick }: { onPick: (latlng: LatLngLiteral) => void }) {
    const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
    const [error, setError] = useState<string>('')

    const handleLocate = (e?: React.MouseEvent) => {
        if (e) {
            e.preventDefault()
            e.stopPropagation()
        }

        setStatus('loading')
        setError('')

        if (!('geolocation' in navigator)) {
            setStatus('error')
            setError('Geolocation not supported')
            return
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude, accuracy } = pos.coords

                // Validate coordinates are in reasonable range
                if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
                    setStatus('error')
                    setError('Invalid coordinates received')
                    return
                }

                // Reject extremely inaccurate positions (> 5km) which are often IP-based guesses
                if (accuracy > 5000) {
                    setStatus('error')
                    setError(`Location too inaccurate (±${Math.round(accuracy / 1000)}km). Please enable precise location in browser settings.`)
                    return
                }

                // Check if we're getting a default/null island location (0,0) or other suspicious coords
                if (Math.abs(latitude) < 0.01 && Math.abs(longitude) < 0.01) {
                    setStatus('error')
                    setError('Received invalid location (0,0). Please check browser location permissions.')
                    return
                }

                console.log(`Location found: ${latitude}, ${longitude} (accuracy: ±${Math.round(accuracy)}m)`)
                
                setStatus('idle')
                onPick({ lat: latitude, lng: longitude })
            },
            (err) => {
                setStatus('error')
                setError(err.message || 'Unable to get location. Please check browser permissions.')
            },
            { 
                enableHighAccuracy: true, 
                timeout: 30000,
                maximumAge: 0 
            }
        )
    }

    return (
        <div className="leaflet-top leaflet-right m-3" style={{ position: 'absolute', top: 0, right: 0, zIndex: 1000 }}>
            <button
                type="button"
                className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-gray-900 shadow ring-1 ring-gray-200 hover:bg-gray-50"
                onClick={handleLocate}
                disabled={status === 'loading'}
            >
                {status === 'loading' ? 'Locating…' : 'Locate me'}
            </button>
            {status === 'error' && <div className="mt-1 max-w-[260px] rounded bg-red-50 p-2 text-xs text-red-700">{error}</div>}
        </div>
    )
}

function ClickToPick({ onPick }: { onPick: (latlng: LatLngLiteral) => void }) {
    const map = useMap()

    useEffect(() => {
        function onClick(e: LeafletMouseEvent) {
            onPick(e.latlng)
        }
        map.on('click', onClick)
        return () => {
            map.off('click', onClick)
        }
    }, [map, onPick])

    return null
}

function FlyTo({ position, zoom }: { position: LatLngLiteral; zoom: number }) {
    const map = useMap()

    useEffect(() => {
        map.flyTo(position, zoom, { animate: true, duration: 0.6 })
    }, [map, position, zoom])

    return null
}

export default function LeafletMapPicker({ latitude, longitude, onChange, heightClassName = 'h-80', zoom = 13 }: Props) {
    const hasPoint = Number.isFinite(latitude) && Number.isFinite(longitude)

    const fallbackCenter = useMemo<LatLngLiteral>(() => {
        return { lat: 42.6977, lng: 23.3219 }
    }, [])

    const position = hasPoint ? ({ lat: latitude as number, lng: longitude as number } satisfies LatLngLiteral) : undefined

    return (
        <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700">Pick location on map</div>

            <div className={`relative overflow-hidden rounded-xl border bg-white ${heightClassName}`.trim()}>
                <MapContainer center={position ?? fallbackCenter} zoom={zoom} scrollWheelZoom className="h-full w-full">
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <LocateButton
                        onPick={(latlng) => onChange({ latitude: round6(latlng.lat), longitude: round6(latlng.lng) })}
                    />

                    <ClickToPick onPick={(latlng) => onChange({ latitude: round6(latlng.lat), longitude: round6(latlng.lng) })} />

                    {position && (
                        <>
                            <FlyTo position={position} zoom={zoom} />
                            <Marker
                                position={position}
                                draggable
                                eventHandlers={{
                                    dragend: (e) => {
                                        const m = e.target as L.Marker
                                        const ll = m.getLatLng()
                                        onChange({ latitude: round6(ll.lat), longitude: round6(ll.lng) })
                                    },
                                }}
                            />
                        </>
                    )}
                </MapContainer>
            </div>

            <div className="text-xs text-gray-500">Click to place the marker. Drag the marker to adjust. Use “Locate me” to center on your device.</div>
        </div>
    )
}

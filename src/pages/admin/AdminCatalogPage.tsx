import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import LeafletMapPicker from '../../components/ui/LeafletMapPicker'
import { getErrorMessage } from '../../lib/getErrorMessage'
import * as catalogApi from '../../api/catalogApi'
import * as adminCatalogApi from '../../api/adminCatalogApi'
import { reverseGeocodeOSM } from '../../lib/geocoding'

type Tab = 'locations' | 'categories' | 'tariffs' | 'extras'

type TabDef = { id: Tab; label: string; description: string }

function parseRequiredNumber(value: string): number {
    const trimmed = value.trim()
    const n = Number(trimmed)
    if (!trimmed || Number.isNaN(n)) throw new Error('Invalid number')
    return n
}

function SegmentedTabs({ value, onChange, tabs }: { value: Tab; onChange: (t: Tab) => void; tabs: TabDef[] }) {
    return (
        <div className="inline-flex w-full flex-wrap gap-2 rounded-2xl bg-white p-2 ring-1 ring-gray-200">
            {tabs.map((t) => (
                <button
                    key={t.id}
                    type="button"
                    onClick={() => onChange(t.id)}
                    className={
                        value === t.id
                            ? 'rounded-xl bg-black px-4 py-2 text-sm font-medium text-white'
                            : 'rounded-xl bg-white px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50'
                    }
                >
                    {t.label}
                </button>
            ))}
        </div>
    )
}

function isTab(x: string | null): x is Tab {
    return x === 'locations' || x === 'categories' || x === 'tariffs' || x === 'extras'
}

export default function AdminCatalogPage() {
    const qc = useQueryClient()
    const [searchParams, setSearchParams] = useSearchParams()

    const [tab, setTab] = useState<Tab>(() => {
        const raw = searchParams.get('tab')
        return isTab(raw) ? raw : 'locations'
    })

    useEffect(() => {
        const raw = searchParams.get('tab')
        if (isTab(raw) && raw !== tab) setTab(raw)
        if (!raw) setSearchParams({ tab }, { replace: true })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams])

    const setTabAndUrl = (t: Tab) => {
        setTab(t)
        setSearchParams({ tab: t }, { replace: true })
    }

    const categoriesQuery = useQuery({ queryKey: ['carCategories'], queryFn: catalogApi.listCarCategories })
    const locationsQuery = useQuery({ queryKey: ['locations'], queryFn: catalogApi.listLocations })
    const tariffsQuery = useQuery({ queryKey: ['tariffPlans'], queryFn: catalogApi.listTariffPlans })
    const extrasQuery = useQuery({ queryKey: ['extraServices'], queryFn: catalogApi.listExtraServices })

    const [newCategoryName, setNewCategoryName] = useState('')
    const [newCategoryDescription, setNewCategoryDescription] = useState('')
    const createCategory = useMutation({
        mutationFn: () =>
            adminCatalogApi.createCarCategory({
                name: newCategoryName.trim(),
                description: newCategoryDescription.trim() || undefined,
            }),
        onSuccess: async () => {
            setNewCategoryName('')
            setNewCategoryDescription('')
            await qc.invalidateQueries({ queryKey: ['carCategories'] })
        },
    })

    const [newLocationName, setNewLocationName] = useState('')
    const [newLocationCity, setNewLocationCity] = useState('')
    const [newLocationAddress, setNewLocationAddress] = useState('')
    const [newLocationLatitude, setNewLocationLatitude] = useState('')
    const [newLocationLongitude, setNewLocationLongitude] = useState('')

    const [autoAddressEnabled, setAutoAddressEnabled] = useState(true)
    const [autoAddressStatus, setAutoAddressStatus] = useState<'idle' | 'loading' | 'error'>('idle')
    const [autoAddressError, setAutoAddressError] = useState<string>('')
    const lastAutoAddressRef = useRef<string>('')
    const abortRef = useRef<AbortController | null>(null)

    const createLocation = useMutation({
        mutationFn: () =>
            adminCatalogApi.createLocation({
                name: newLocationName.trim(),
                city: newLocationCity.trim(),
                address: newLocationAddress.trim(),
                latitude: parseRequiredNumber(newLocationLatitude),
                longitude: parseRequiredNumber(newLocationLongitude),
            }),
        onSuccess: async () => {
            setNewLocationName('')
            setNewLocationCity('')
            setNewLocationAddress('')
            setNewLocationLatitude('')
            setNewLocationLongitude('')
            setAutoAddressStatus('idle')
            setAutoAddressError('')
            lastAutoAddressRef.current = ''
            await qc.invalidateQueries({ queryKey: ['locations'] })
        },
    })

    useEffect(() => {
        if (tab !== 'locations') return
        if (!autoAddressEnabled) return

        const lat = Number(newLocationLatitude)
        const lng = Number(newLocationLongitude)
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return

        const key = `${lat},${lng}`
        if (key === lastAutoAddressRef.current) return

        setAutoAddressStatus('loading')
        setAutoAddressError('')

        abortRef.current?.abort()
        const ac = new AbortController()
        abortRef.current = ac

        const t = window.setTimeout(async () => {
            try {
                const res = await reverseGeocodeOSM({ latitude: lat, longitude: lng, signal: ac.signal })
                if (ac.signal.aborted) return

                lastAutoAddressRef.current = key
                setNewLocationAddress(res.displayName)
                setAutoAddressStatus('idle')
            } catch (e) {
                if (ac.signal.aborted) return
                setAutoAddressStatus('error')
                setAutoAddressError(getErrorMessage(e))
            }
        }, 650)

        return () => {
            window.clearTimeout(t)
            ac.abort()
        }
    }, [tab, autoAddressEnabled, newLocationLatitude, newLocationLongitude])

    const [newTariffName, setNewTariffName] = useState('')
    const [newTariffPrice, setNewTariffPrice] = useState('')
    const createTariff = useMutation({
        mutationFn: () => adminCatalogApi.createTariffPlan({ name: newTariffName.trim(), pricePerDay: Number(newTariffPrice) }),
        onSuccess: async () => {
            setNewTariffName('')
            setNewTariffPrice('')
            await qc.invalidateQueries({ queryKey: ['tariffPlans'] })
        },
    })

    const [newExtraName, setNewExtraName] = useState('')
    const [newExtraPrice, setNewExtraPrice] = useState('')
    const createExtra = useMutation({
        mutationFn: () => adminCatalogApi.createExtraService({ name: newExtraName.trim(), price: Number(newExtraPrice) }),
        onSuccess: async () => {
            setNewExtraName('')
            setNewExtraPrice('')
            await qc.invalidateQueries({ queryKey: ['extraServices'] })
        },
    })

    const anyError =
        createCategory.error ??
        createLocation.error ??
        createTariff.error ??
        createExtra.error ??
        categoriesQuery.error ??
        locationsQuery.error ??
        tariffsQuery.error ??
        extrasQuery.error

    const tabs: TabDef[] = useMemo(
        () => [
            { id: 'locations', label: 'Locations', description: 'Pickup and dropoff offices.' },
            { id: 'categories', label: 'Categories', description: 'Vehicle categories shown to customers.' },
            { id: 'tariffs', label: 'Tariff plans', description: 'Pricing per day.' },
            { id: 'extras', label: 'Extras', description: 'Optional add-ons (GPS, child seat, etc.).' },
        ],
        [],
    )

    const activeTab = tabs.find((t) => t.id === tab)

    const canCreateLocation =
        !!newLocationName.trim() &&
        !!newLocationCity.trim() &&
        !!newLocationAddress.trim() &&
        Number.isFinite(Number(newLocationLatitude)) &&
        Number.isFinite(Number(newLocationLongitude))

    return (
        <div className="space-y-6">
            <Card>
                <CardBody className="p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h1 className="text-3xl font-semibold tracking-tight">Catalog setup</h1>
                            <p className="mt-1 text-sm text-gray-600">Maintain locations, categories, tariff plans and extras.</p>
                        </div>
                    </div>

                    <div className="mt-5">
                        <SegmentedTabs value={tab} onChange={setTabAndUrl} tabs={tabs} />
                    </div>

                    {activeTab && <div className="mt-3 text-sm text-gray-600">{activeTab.description}</div>}
                </CardBody>
            </Card>

            {anyError && <Alert variant="error">{getErrorMessage(anyError as unknown)}</Alert>}

            {tab === 'categories' && (
                <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
                    <Card>
                        <CardHeader>
                            <div className="font-medium">New category</div>
                        </CardHeader>
                        <CardBody className="space-y-3">
                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Name</div>
                                <div className="mt-1">
                                    <Input value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="SUV" />
                                </div>
                            </label>

                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Description</div>
                                <div className="mt-1">
                                    <Input
                                        value={newCategoryDescription}
                                        onChange={(e) => setNewCategoryDescription(e.target.value)}
                                        placeholder="Spacious vehicles for families"
                                    />
                                </div>
                            </label>

                            <Button className="w-full" type="button" disabled={!newCategoryName.trim() || createCategory.isPending} onClick={() => createCategory.mutate()}>
                                {createCategory.isPending ? 'Adding…' : 'Add category'}
                            </Button>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="font-medium">All categories</div>
                        </CardHeader>
                        <CardBody>
                            {categoriesQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
                            {categoriesQuery.data && (
                                <ul className="divide-y rounded-xl border">
                                    {categoriesQuery.data.map((c) => (
                                        <li key={c.id} className="px-4 py-3">
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">{c.name}</div>
                                                    <div className="mt-1 text-xs text-gray-600">ID: {c.id}</div>
                                                </div>
                                            </div>
                                            {c.description && <div className="mt-2 text-sm text-gray-600">{c.description}</div>}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardBody>
                    </Card>
                </div>
            )}

            {tab === 'locations' && (
                <div className="grid gap-4 lg:grid-cols-[520px_1fr]">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between gap-3">
                                <div className="font-medium">New location</div>
                                <label className="flex items-center gap-2 text-sm text-gray-700">
                                    <input type="checkbox" checked={autoAddressEnabled} onChange={(e) => setAutoAddressEnabled(e.target.checked)} />
                                    Auto address
                                </label>
                            </div>
                        </CardHeader>
                        <CardBody className="space-y-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">Name</div>
                                    <div className="mt-1">
                                        <Input value={newLocationName} onChange={(e) => setNewLocationName(e.target.value)} placeholder="Airport desk" />
                                    </div>
                                </label>

                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">City</div>
                                    <div className="mt-1">
                                        <Input value={newLocationCity} onChange={(e) => setNewLocationCity(e.target.value)} placeholder="Sofia" />
                                    </div>
                                </label>

                                <label className="block sm:col-span-2">
                                    <div className="text-sm font-medium text-gray-700">Address</div>
                                    <div className="mt-1">
                                        <Input value={newLocationAddress} onChange={(e) => setNewLocationAddress(e.target.value)} placeholder="Terminal 2" />
                                    </div>
                                    {autoAddressEnabled && autoAddressStatus !== 'idle' && (
                                        <div className="mt-1 text-xs text-gray-500">
                                            {autoAddressStatus === 'loading' ? 'Looking up address…' : `Address lookup failed: ${autoAddressError}`}
                                        </div>
                                    )}
                                </label>

                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">Latitude</div>
                                    <div className="mt-1">
                                        <Input value={newLocationLatitude} onChange={(e) => setNewLocationLatitude(e.target.value)} placeholder="42.6977" inputMode="decimal" />
                                    </div>
                                </label>

                                <label className="block">
                                    <div className="text-sm font-medium text-gray-700">Longitude</div>
                                    <div className="mt-1">
                                        <Input value={newLocationLongitude} onChange={(e) => setNewLocationLongitude(e.target.value)} placeholder="23.3219" inputMode="decimal" />
                                    </div>
                                </label>
                            </div>

                            <LeafletMapPicker
                                latitude={newLocationLatitude === '' ? undefined : Number(newLocationLatitude)}
                                longitude={newLocationLongitude === '' ? undefined : Number(newLocationLongitude)}
                                onChange={({ latitude, longitude }) => {
                                    lastAutoAddressRef.current = ''
                                    setNewLocationLatitude(String(latitude))
                                    setNewLocationLongitude(String(longitude))
                                }}
                            />

                            <Button className="w-full" type="button" disabled={!canCreateLocation || createLocation.isPending} onClick={() => createLocation.mutate()}>
                                {createLocation.isPending ? 'Adding…' : 'Add location'}
                            </Button>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="font-medium">All locations</div>
                        </CardHeader>
                        <CardBody>
                            {locationsQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
                            {locationsQuery.data && (
                                <ul className="divide-y rounded-xl border">
                                    {locationsQuery.data.map((l) => (
                                        <li key={l.id} className="px-4 py-3">
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">{l.name}</div>
                                                    <div className="mt-1 text-xs text-gray-600">
                                                        ID: {l.id}
                                                        {l.city ? ` • ${l.city}` : ''}
                                                    </div>
                                                    {l.address && <div className="mt-2 text-sm text-gray-600">{l.address}</div>}
                                                    {Number.isFinite(l.latitude) && Number.isFinite(l.longitude) && (
                                                        <div className="mt-2 text-xs text-gray-500">
                                                            {l.latitude}, {l.longitude}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardBody>
                    </Card>
                </div>
            )}

            {tab === 'tariffs' && (
                <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
                    <Card>
                        <CardHeader>
                            <div className="font-medium">New tariff plan</div>
                        </CardHeader>
                        <CardBody className="space-y-3">
                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Name</div>
                                <div className="mt-1">
                                    <Input value={newTariffName} onChange={(e) => setNewTariffName(e.target.value)} placeholder="Standard" />
                                </div>
                            </label>

                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Price per day</div>
                                <div className="mt-1">
                                    <Input value={newTariffPrice} onChange={(e) => setNewTariffPrice(e.target.value)} placeholder="49" type="number" min={0} />
                                </div>
                            </label>

                            <Button
                                className="w-full"
                                type="button"
                                disabled={!newTariffName.trim() || !newTariffPrice || Number.isNaN(Number(newTariffPrice)) || createTariff.isPending}
                                onClick={() => createTariff.mutate()}
                            >
                                {createTariff.isPending ? 'Adding…' : 'Add tariff'}
                            </Button>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="font-medium">All tariff plans</div>
                        </CardHeader>
                        <CardBody>
                            {tariffsQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
                            {tariffsQuery.data && (
                                <ul className="divide-y rounded-xl border">
                                    {tariffsQuery.data.map((t) => (
                                        <li key={t.id} className="flex items-center justify-between px-4 py-3 text-sm">
                                            <div>
                                                <div className="font-medium text-gray-900">{t.name}</div>
                                                <div className="mt-1 text-xs text-gray-600">ID: {t.id}</div>
                                            </div>
                                            <div className="text-gray-700">{t.pricePerDay ?? '—'} / day</div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardBody>
                    </Card>
                </div>
            )}

            {tab === 'extras' && (
                <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
                    <Card>
                        <CardHeader>
                            <div className="font-medium">New extra service</div>
                        </CardHeader>
                        <CardBody className="space-y-3">
                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Name</div>
                                <div className="mt-1">
                                    <Input value={newExtraName} onChange={(e) => setNewExtraName(e.target.value)} placeholder="Child seat" />
                                </div>
                            </label>

                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Price</div>
                                <div className="mt-1">
                                    <Input value={newExtraPrice} onChange={(e) => setNewExtraPrice(e.target.value)} placeholder="5" type="number" min={0} />
                                </div>
                            </label>

                            <Button
                                className="w-full"
                                type="button"
                                disabled={!newExtraName.trim() || !newExtraPrice || Number.isNaN(Number(newExtraPrice)) || createExtra.isPending}
                                onClick={() => createExtra.mutate()}
                            >
                                {createExtra.isPending ? 'Adding…' : 'Add extra'}
                            </Button>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="font-medium">All extras</div>
                        </CardHeader>
                        <CardBody>
                            {extrasQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
                            {extrasQuery.data && (
                                <ul className="divide-y rounded-xl border">
                                    {extrasQuery.data.map((x) => (
                                        <li key={x.id} className="flex items-center justify-between px-4 py-3 text-sm">
                                            <div>
                                                <div className="font-medium text-gray-900">{x.name}</div>
                                                <div className="mt-1 text-xs text-gray-600">ID: {x.id}</div>
                                            </div>
                                            <div className="text-gray-700">{x.price ?? '—'}</div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardBody>
                    </Card>
                </div>
            )}
        </div>
    )
}

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { getErrorMessage } from '../../lib/getErrorMessage'
import * as carsApi from '../../api/carsApi'
import * as catalogApi from '../../api/catalogApi'
import * as adminCarsApi from '../../api/adminCarsApi'

function formatMoney(value?: number) {
    if (value == null) return '—'
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(value)
    } catch {
        return String(value)
    }
}

export default function AdminCarsPage() {
    const qc = useQueryClient()

    const [categoryId, setCategoryId] = useState<number | ''>('')
    const [locationId, setLocationId] = useState<number | ''>('')
    const [isActive, setIsActive] = useState<'all' | 'true' | 'false'>('all')

    const [make, setMake] = useState('')
    const [model, setModel] = useState('')
    const [year, setYear] = useState('')
    const [plateNumber, setPlateNumber] = useState('')
    const [newCarCategoryId, setNewCarCategoryId] = useState<number | ''>('')
    const [newCarLocationId, setNewCarLocationId] = useState<number | ''>('')
    const [dailyPrice, setDailyPrice] = useState('')
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imageUrl, setImageUrl] = useState('')
    const [newCarIsActive, setNewCarIsActive] = useState(true)

    const categoriesQuery = useQuery({ queryKey: ['carCategories'], queryFn: catalogApi.listCarCategories })
    const locationsQuery = useQuery({ queryKey: ['locations'], queryFn: catalogApi.listLocations })

    const listParams = useMemo(() => {
        return {
            categoryId: categoryId === '' ? undefined : categoryId,
            locationId: locationId === '' ? undefined : locationId,
            isActive: isActive === 'all' ? undefined : isActive === 'true',
        }
    }, [categoryId, locationId, isActive])

    const carsQuery = useQuery({
        queryKey: ['adminCars', listParams],
        queryFn: () => carsApi.listCars(listParams),
    })

    const createMutation = useMutation({
        mutationFn: async () => {
            const created = await adminCarsApi.createCar({
                make: make.trim(),
                model: model.trim(),
                year: Number(year),
                plateNumber: plateNumber.trim(),
                categoryId: Number(newCarCategoryId),
                currentLocationId: Number(newCarLocationId),
                dailyBasePrice: Number(dailyPrice),
                isActive: newCarIsActive,
                imageUrl: imageUrl.trim() || undefined,
            })

            if (imageFile) {
                return await adminCarsApi.uploadCarImage(created.id, imageFile)
            }

            return created
        },
        onSuccess: async () => {
            setMake('')
            setModel('')
            setYear('')
            setPlateNumber('')
            setNewCarCategoryId('')
            setNewCarLocationId('')
            setDailyPrice('')
            setImageFile(null)
            setImageUrl('')
            setNewCarIsActive(true)
            await qc.invalidateQueries({ queryKey: ['adminCars'] })
        },
    })

    const canCreate =
        !!make.trim() &&
        !!model.trim() &&
        !!year &&
        Number.isFinite(Number(year)) &&
        !!plateNumber.trim() &&
        newCarCategoryId !== '' &&
        newCarLocationId !== '' &&
        dailyPrice !== '' &&
        !Number.isNaN(Number(dailyPrice))

    return (
        <div className="space-y-6">
            <Card>
                <CardBody className="p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h1 className="text-3xl font-semibold tracking-tight">Cars</h1>
                            <p className="mt-1 text-sm text-gray-600">Add vehicles and manage availability.</p>
                        </div>
                        <Link className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100" to="/admin">
                            Admin home
                        </Link>
                    </div>
                </CardBody>
            </Card>

            <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
                <Card>
                    <CardHeader>
                        <div className="font-medium">Add car</div>
                    </CardHeader>
                    <CardBody className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Make</div>
                                <div className="mt-1">
                                    <Input value={make} onChange={(e) => setMake(e.target.value)} placeholder="Toyota" />
                                </div>
                            </label>

                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Model</div>
                                <div className="mt-1">
                                    <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Corolla" />
                                </div>
                            </label>

                            <label className="block sm:col-span-2">
                                <div className="text-sm font-medium text-gray-700">Year</div>
                                <div className="mt-1">
                                    <Input
                                        value={year}
                                        onChange={(e) => setYear(e.target.value)}
                                        type="number"
                                        min={1900}
                                        max={new Date().getFullYear() + 1}
                                        placeholder="2022"
                                    />
                                </div>
                            </label>

                            <label className="block sm:col-span-2">
                                <div className="text-sm font-medium text-gray-700">Plate number</div>
                                <div className="mt-1">
                                    <Input value={plateNumber} onChange={(e) => setPlateNumber(e.target.value)} placeholder="CA1234AB" />
                                </div>
                            </label>

                            <label className="block sm:col-span-2">
                                <div className="text-sm font-medium text-gray-700">Category</div>
                                <div className="mt-1">
                                    <Select value={newCarCategoryId} onChange={(e) => setNewCarCategoryId(e.target.value ? Number(e.target.value) : '')}>
                                        <option value="">Select</option>
                                        {categoriesQuery.data?.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </Select>
                                </div>
                            </label>

                            <label className="block sm:col-span-2">
                                <div className="text-sm font-medium text-gray-700">Location</div>
                                <div className="mt-1">
                                    <Select value={newCarLocationId} onChange={(e) => setNewCarLocationId(e.target.value ? Number(e.target.value) : '')}>
                                        <option value="">Select</option>
                                        {locationsQuery.data?.map((l) => (
                                            <option key={l.id} value={l.id}>
                                                {l.name}
                                            </option>
                                        ))}
                                    </Select>
                                </div>
                            </label>

                            <label className="block">
                                <div className="text-sm font-medium text-gray-700">Daily base price</div>
                                <div className="mt-1">
                                    <Input value={dailyPrice} onChange={(e) => setDailyPrice(e.target.value)} type="number" min={0} placeholder="49" />
                                </div>
                            </label>

                            <label className="flex items-end gap-2 rounded-xl border bg-white px-3 py-3">
                                <input type="checkbox" checked={newCarIsActive} onChange={(e) => setNewCarIsActive(e.target.checked)} />
                                <span className="text-sm font-medium text-gray-900">Active</span>
                            </label>

                            <label className="block sm:col-span-2">
                                <div className="text-sm font-medium text-gray-700">Image</div>
                                <div className="mt-1">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="block w-full text-sm text-gray-700 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-900 hover:file:bg-gray-200"
                                        onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                                    />
                                </div>
                                <div className="mt-1 text-xs text-gray-500">If you upload an image, the API should return a static image URL.</div>
                            </label>

                            <label className="block sm:col-span-2">
                                <div className="text-sm font-medium text-gray-700">Image URL (optional)</div>
                                <div className="mt-1">
                                    <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
                                </div>
                                <div className="mt-1 text-xs text-gray-500">Used only when no file is uploaded.</div>
                            </label>
                        </div>

                        {createMutation.isError && <Alert variant="error">{getErrorMessage(createMutation.error)}</Alert>}

                        <Button className="w-full" type="button" disabled={!canCreate || createMutation.isPending} onClick={() => createMutation.mutate()}>
                            {createMutation.isPending ? 'Adding…' : 'Add car'}
                        </Button>
                    </CardBody>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="font-medium">Cars</div>
                    </CardHeader>
                    <CardBody className="space-y-4">
                        <Card className="border-0 bg-transparent shadow-none">
                            <CardBody className="p-0">
                                <div className="grid gap-3 lg:grid-cols-3">
                                    <label className="block">
                                        <div className="text-sm font-medium text-gray-700">Category</div>
                                        <div className="mt-1">
                                            <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}>
                                                <option value="">All</option>
                                                {categoriesQuery.data?.map((c) => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.name}
                                                    </option>
                                                ))}
                                            </Select>
                                        </div>
                                    </label>

                                    <label className="block">
                                        <div className="text-sm font-medium text-gray-700">Location</div>
                                        <div className="mt-1">
                                            <Select value={locationId} onChange={(e) => setLocationId(e.target.value ? Number(e.target.value) : '')}>
                                                <option value="">All</option>
                                                {locationsQuery.data?.map((l) => (
                                                    <option key={l.id} value={l.id}>
                                                        {l.name}
                                                    </option>
                                                ))}
                                            </Select>
                                        </div>
                                    </label>

                                    <label className="block">
                                        <div className="text-sm font-medium text-gray-700">Status</div>
                                        <div className="mt-1">
                                            <Select value={isActive} onChange={(e) => setIsActive((e.target.value as 'all' | 'true' | 'false') ?? 'all')}>
                                                <option value="all">All</option>
                                                <option value="true">Active</option>
                                                <option value="false">Inactive</option>
                                            </Select>
                                        </div>
                                    </label>
                                </div>
                            </CardBody>
                        </Card>

                        {carsQuery.isLoading && <div className="text-sm text-gray-600">Loading…</div>}
                        {carsQuery.isError && <Alert variant="error">{getErrorMessage(carsQuery.error)}</Alert>}

                        {carsQuery.data && carsQuery.data.length === 0 && <div className="text-sm text-gray-600">No cars found.</div>}

                        {carsQuery.data && carsQuery.data.length > 0 && (
                            <div className="overflow-auto">
                                <table className="w-full min-w-[900px] table-auto border-separate border-spacing-0 text-sm">
                                    <thead>
                                        <tr className="text-left text-gray-600">
                                            <th className="border-b px-3 py-2">ID</th>
                                            <th className="border-b px-3 py-2">Make</th>
                                            <th className="border-b px-3 py-2">Model</th>
                                            <th className="border-b px-3 py-2">Year</th>
                                            <th className="border-b px-3 py-2">Plate</th>
                                            <th className="border-b px-3 py-2">Category</th>
                                            <th className="border-b px-3 py-2">Location</th>
                                            <th className="border-b px-3 py-2">Daily</th>
                                            <th className="border-b px-3 py-2">Active</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {carsQuery.data.map((c) => (
                                            <tr key={c.id}>
                                                <td className="border-b px-3 py-2">{c.id}</td>
                                                <td className="border-b px-3 py-2">{c.make ?? '—'}</td>
                                                <td className="border-b px-3 py-2">{c.model ?? '—'}</td>
                                                <td className="border-b px-3 py-2">{c.year ?? '—'}</td>
                                                <td className="border-b px-3 py-2">{c.plateNumber ?? '—'}</td>
                                                <td className="border-b px-3 py-2">{c.categoryName ?? c.categoryId ?? '—'}</td>
                                                <td className="border-b px-3 py-2">{c.locationName ?? c.locationId ?? '—'}</td>
                                                <td className="border-b px-3 py-2">{formatMoney((c as any).dailyBasePrice ?? c.dailyPrice)}</td>
                                                <td className="border-b px-3 py-2">{c.isActive ? 'Yes' : 'No'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardBody>
                </Card>
            </div>
        </div>
    )
}

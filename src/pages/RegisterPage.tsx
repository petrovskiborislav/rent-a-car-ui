import { useMemo, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import * as authApi from '../api/authApi'
import { getErrorMessage } from '../lib/getErrorMessage'

function splitLines(message: string): string[] {
    return message
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
}

export default function RegisterPage() {
    const navigate = useNavigate()
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [phone, setPhone] = useState('')
    const [drivingLicenseNumber, setDrivingLicenseNumber] = useState('')
    const [password, setPassword] = useState('')

    const mutation = useMutation({
        mutationFn: () =>
            authApi.register({
                fullName,
                email,
                phone,
                drivingLicenseNumber,
                password,
            }),
        onSuccess: () => navigate('/login'),
    })

    const errorMessage = mutation.isError ? getErrorMessage(mutation.error) : ''
    const errorLines = useMemo(() => splitLines(errorMessage), [errorMessage])

    return (
        <div className="mx-auto w-full max-w-lg">
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <div className="mb-6">
                    <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
                    <p className="mt-1 text-sm text-gray-600">Register to reserve cars and manage rentals.</p>
                </div>

                <form
                    className="space-y-4"
                    onSubmit={(e) => {
                        e.preventDefault()
                        mutation.mutate()
                    }}
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Full name</div>
                            <input
                                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                type="text"
                                autoComplete="name"
                                placeholder="John Doe"
                                required
                            />
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Phone</div>
                            <input
                                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                type="tel"
                                autoComplete="tel"
                                placeholder="+359..."
                                required
                            />
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Email</div>
                            <input
                                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                type="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                required
                            />
                        </label>

                        <label className="block">
                            <div className="text-sm font-medium text-gray-700">Driving license #</div>
                            <input
                                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                                value={drivingLicenseNumber}
                                onChange={(e) => setDrivingLicenseNumber(e.target.value)}
                                type="text"
                                autoComplete="off"
                                placeholder="DL123456"
                                required
                            />
                        </label>

                        <label className="block sm:col-span-2">
                            <div className="text-sm font-medium text-gray-700">Password</div>
                            <input
                                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                type="password"
                                autoComplete="new-password"
                                placeholder="••••••••"
                                required
                            />
                        </label>
                    </div>

                    {mutation.isError && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-3">
                            <div className="text-sm font-medium text-red-800">Registration failed</div>
                            {errorLines.length > 1 ? (
                                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-700">
                                    {errorLines.map((l) => (
                                        <li key={l}>{l}</li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="mt-2 text-sm text-red-700">{errorMessage}</div>
                            )}
                        </div>
                    )}

                    <button
                        className="w-full rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-900 disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={mutation.isPending}
                        type="submit"
                    >
                        {mutation.isPending ? 'Creating…' : 'Register'}
                    </button>

                    <div className="text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link className="font-medium text-black underline-offset-4 hover:underline" to="/login">
                            Login
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    )
}

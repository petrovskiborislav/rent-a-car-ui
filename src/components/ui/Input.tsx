import type { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement>

export default function Input({ className = '', ...props }: Props) {
    return (
        <input
            className={
                `w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none ` +
                `focus:border-black focus:ring-2 focus:ring-black/10 ${className}`
            }
            {...props}
        />
    )
}

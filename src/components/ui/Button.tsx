import type { ButtonHTMLAttributes, PropsWithChildren } from 'react'

type Variant = 'primary' | 'secondary' | 'danger'

export default function Button(
    props: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>> & {
        variant?: Variant
    },
) {
    const { variant = 'primary', className = '', ...rest } = props

    const base =
        'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60'

    const styles: Record<Variant, string> = {
        primary: 'bg-black text-white hover:bg-gray-900',
        secondary: 'bg-white text-gray-900 ring-1 ring-gray-200 hover:bg-gray-50',
        danger: 'bg-red-600 text-white hover:bg-red-700',
    }

    return <button className={`${base} ${styles[variant]} ${className}`.trim()} {...rest} />
}

import type { HTMLAttributes, PropsWithChildren } from 'react'

type Variant = 'error' | 'info' | 'success'

type Props = PropsWithChildren<HTMLAttributes<HTMLDivElement>> & {
    variant?: Variant
    title?: string
}

export default function Alert({ variant = 'info', title, className = '', children, ...rest }: Props) {
    const styles: Record<Variant, string> = {
        info: 'border-gray-200 bg-gray-50 text-gray-800',
        success: 'border-green-200 bg-green-50 text-green-800',
        error: 'border-red-200 bg-red-50 text-red-800',
    }

    return (
        <div className={`rounded-xl border p-3 text-sm ${styles[variant]} ${className}`.trim()} {...rest}>
            {title && <div className="font-medium">{title}</div>}
            <div className={title ? 'mt-1' : ''}>{children}</div>
        </div>
    )
}

import type { HTMLAttributes, PropsWithChildren } from 'react'

type CardProps = PropsWithChildren<HTMLAttributes<HTMLDivElement>>

export function Card({ className = '', ...props }: CardProps) {
    return <div className={`rounded-2xl border bg-white shadow-sm ${className}`.trim()} {...props} />
}

export function CardHeader({ className = '', ...props }: CardProps) {
    return <div className={`border-b p-5 ${className}`.trim()} {...props} />
}

export function CardBody({ className = '', ...props }: CardProps) {
    return <div className={`p-5 ${className}`.trim()} {...props} />
}

import axios from 'axios'

type StandardMessageShape = {
    message?: string
}

type AspNetValidationProblemDetails = {
    title?: string
    detail?: string
    errors?: Record<string, string[]>
}

export function getErrorMessage(err: unknown): string {
    if (!err) return 'Unknown error'

    if (axios.isAxiosError(err)) {
        const status = err.response?.status
        const data = err.response?.data as unknown

        if (typeof data === 'string' && data.trim()) return data

        const msg = (data as StandardMessageShape | undefined)?.message
        if (msg) return msg

        const pd = data as AspNetValidationProblemDetails | undefined
        const validationErrors = pd?.errors
        if (validationErrors && typeof validationErrors === 'object') {
            const flattened = Object.entries(validationErrors)
                .flatMap(([field, messages]) => (messages ?? []).map((m) => `${field}: ${m}`))
                .filter(Boolean)
            if (flattened.length) return flattened.join('\n')
        }

        if (pd?.detail) return pd.detail
        if (pd?.title) return pd.title

        if (status) return `Request failed (${status})`
        if (err.message) return err.message

        return 'Request failed'
    }

    return err instanceof Error ? err.message : String(err)
}

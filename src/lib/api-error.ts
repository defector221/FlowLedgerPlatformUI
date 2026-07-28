import { isAxiosError } from 'axios'

interface ProblemDetail {
  title?: string
  detail?: string
  message?: string
  error?: string
}

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: string }).code
    if (code === 'ERR_SESSION_EXPIRED' || code === 'ERR_CANCELED') {
      return 'Your session has expired. Please sign in again.'
    }
  }

  if (isAxiosError(error)) {
    if (!error.response) {
      if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.'
      return 'Unable to reach the server. Check your connection and try again.'
    }

    const data = error.response.data as ProblemDetail | string | undefined
    if (typeof data === 'string' && data.trim()) return data.trim()
    if (data && typeof data === 'object') {
      if (typeof data.detail === 'string' && data.detail.trim()) return data.detail.trim()
      if (typeof data.message === 'string' && data.message.trim()) return data.message.trim()
      if (typeof data.title === 'string' && data.title.trim() && data.title !== 'Bad Request') {
        return data.title.trim()
      }
      if (typeof data.error === 'string' && data.error.trim()) return data.error.trim()
    }

    if (error.response.status === 401) return 'Your session has expired. Please sign in again.'
    if (error.response.status === 403) return 'You do not have permission to perform this action.'
    if (error.response.status === 404) return 'The requested resource was not found.'
    if (error.response.status >= 500) return 'An unexpected server error occurred.'
  }

  if (error instanceof Error && error.message) return error.message
  return fallback
}

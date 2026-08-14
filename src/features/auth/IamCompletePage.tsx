import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { setSession, toAuthSession } from '@/lib/api-client'
import { authApi } from '@/services/api'
import { getApiErrorMessage } from '@/lib/api-error'
import type { LoginResponse } from '@/types/api'

export function IamCompletePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const code = searchParams.get('code')
    if (!code) {
      setError('Missing SSO session code')
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const payload = (await authApi.iamClaim(code)) as LoginResponse
        if (cancelled) return
        setSession(toAuthSession(payload, 'iam'))
        toast.success('Welcome back')
        navigate('/', { replace: true })
      } catch (err) {
        if (cancelled) return
        setError(getApiErrorMessage(err, 'Unable to complete SSO sign-in'))
      }
    })()
    return () => {
      cancelled = true
    }
  }, [navigate, searchParams])

  return (
    <main className="grid min-h-screen place-items-center bg-zinc-950 p-6 text-zinc-100">
      <div className="max-w-md text-center">
        <p className="font-display text-2xl font-semibold tracking-tight">
          FlowLedger <span className="text-sky-400">Platform</span>
        </p>
        <p className="mt-4 text-sm text-zinc-400">{error ?? 'Signing you in with Sankhya IAM…'}</p>
        {error ? (
          <button
            type="button"
            className="mt-6 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white"
            onClick={() => navigate('/login', { replace: true })}
          >
            Back to login
          </button>
        ) : null}
      </div>
    </main>
  )
}

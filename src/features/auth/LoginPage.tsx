import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '@/features/auth/auth'
import { authApi } from '@/services/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { Button, Card, CardContent, Input, Label } from '@/components/ui'

export function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [iamEnabled, setIamEnabled] = useState(false)
  const [iamLoading, setIamLoading] = useState(false)
  const [statusLoaded, setStatusLoaded] = useState(false)

  useEffect(() => {
    if (searchParams.get('reason') === 'session_expired') {
      toast.message('Your session expired. Please sign in again.')
    }
  }, [searchParams])

  useEffect(() => {
    let cancelled = false
    authApi
      .iamStatus()
      .then((status) => {
        if (!cancelled) setIamEnabled(!!status.enabled)
      })
      .catch(() => {
        if (!cancelled) setIamEnabled(false)
      })
      .finally(() => {
        if (!cancelled) setStatusLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    const fromQuery = searchParams.get('from')
    const fromState = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
    navigate(fromQuery || fromState || '/', { replace: true })
  }, [isAuthenticated, navigate, location.state, searchParams])

  async function startIamLogin() {
    setIamLoading(true)
    try {
      const { loginUrl } = await authApi.iamLoginUrl()
      window.location.assign(loginUrl)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to start Sankhya IAM sign-in'))
      setIamLoading(false)
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    try {
      await login(email.trim(), password)
      toast.success('Welcome back')
      const fromQuery = searchParams.get('from')
      const fromState = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
      navigate(fromQuery || fromState || '/', { replace: true })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to sign in. Check your credentials.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden p-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_20%_0%,rgb(56_189_248/0.12),transparent_55%),linear-gradient(160deg,#09090b_0%,#18181b_55%,#0c1220_140%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(rgb(255 255 255 / 35%) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 35%) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <Card className="relative w-full max-w-md border-zinc-700/80 bg-zinc-900/90 backdrop-blur">
        <CardContent className="p-8">
          <p className="font-display text-2xl font-semibold tracking-tight text-zinc-50">
            FlowLedger <span className="text-sky-400">Platform</span>
          </p>
          <h1 className="font-display mt-6 text-xl font-semibold text-zinc-50">Operator sign in</h1>
          <p className="mt-1.5 text-sm text-zinc-400">Access the control plane for tenants, billing, and ops.</p>
          {statusLoaded && iamEnabled ? (
            <div className="mt-6 space-y-4">
              <Button className="w-full" disabled={iamLoading} onClick={() => void startIamLogin()}>
                {iamLoading ? 'Redirecting…' : 'Sign in with Sankhya IAM'}
              </Button>
              <p className="text-center text-xs text-zinc-500">
                Password login is disabled while IAM SSO is enabled.
              </p>
            </div>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={onSubmit}>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ops@flowledger.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button className="w-full" disabled={loading} type="submit">
                {loading ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  )
}

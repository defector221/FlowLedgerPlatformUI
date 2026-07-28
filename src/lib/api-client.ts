import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { LoginResponse, PlatformUser } from '@/types/api'
import { unwrapApi } from '@/lib/api-response'

const TOKEN_KEY = 'platform.auth'

export type AuthSession = {
  accessToken: string
  refreshToken: string
  user: PlatformUser
}

type SessionListener = (session: AuthSession | null) => void

const sessionListeners = new Set<SessionListener>()

export function onAuthSessionChange(listener: SessionListener) {
  sessionListeners.add(listener)
  return () => {
    sessionListeners.delete(listener)
  }
}

function notifySessionListeners(session: AuthSession | null) {
  sessionListeners.forEach((listener) => {
    try {
      listener(session)
    } catch {
      // ignore subscriber errors
    }
  })
}

const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/refresh']
const PUBLIC_APP_PATHS = ['/login']

function isPublicAuthUrl(url?: string) {
  if (!url) return false
  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path))
}

function isPublicAppPath(pathname: string) {
  return PUBLIC_APP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

export const isValidAuthSession = (value: unknown): value is AuthSession => {
  if (!value || typeof value !== 'object') return false
  const session = value as Partial<AuthSession>
  return !!(
    typeof session.accessToken === 'string' &&
    typeof session.refreshToken === 'string' &&
    session.user &&
    typeof session.user.id === 'string' &&
    typeof session.user.email === 'string'
  )
}

export const getSession = (): AuthSession | null => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(TOKEN_KEY) ?? 'null')
    if (!isValidAuthSession(parsed)) {
      if (parsed !== null) localStorage.removeItem(TOKEN_KEY)
      return null
    }
    return parsed
  } catch {
    localStorage.removeItem(TOKEN_KEY)
    return null
  }
}

export const setSession = (session: AuthSession | null) => {
  if (session) localStorage.setItem(TOKEN_KEY, JSON.stringify(session))
  else localStorage.removeItem(TOKEN_KEY)
  notifySessionListeners(session)
}

export const toAuthSession = (payload: LoginResponse): AuthSession => ({
  accessToken: payload.accessToken,
  refreshToken: payload.refreshToken,
  user: payload.user,
})

let forcingLogout = false

export function forceLogoutToLogin(reason: string = 'session_expired') {
  if (forcingLogout) return
  forcingLogout = true
  setSession(null)
  if (typeof window === 'undefined') {
    forcingLogout = false
    return
  }
  const { pathname, search } = window.location
  if (isPublicAppPath(pathname)) {
    forcingLogout = false
    return
  }
  const from = `${pathname}${search}`
  const params = new URLSearchParams()
  if (from && from !== '/') params.set('from', from)
  params.set('reason', reason)
  window.location.assign(`/login?${params.toString()}`)
}

function resolveApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_URL as string | undefined)?.trim()
  return configured || 'http://localhost:7070/api/v1/ops'
}

export const api = axios.create({
  baseURL: resolveApiBaseUrl(),
})

function readJwtExpSeconds(token: string): number | null {
  try {
    const part = token.split('.')[1]
    if (!part) return null
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'))
    const payload = JSON.parse(json) as { exp?: number }
    return typeof payload.exp === 'number' ? payload.exp : null
  } catch {
    return null
  }
}

function accessTokenNeedsRefresh(token: string | undefined, skewSeconds = 60): boolean {
  if (!token) return false
  const exp = readJwtExpSeconds(token)
  if (exp == null) return false
  return exp * 1000 <= Date.now() + skewSeconds * 1000
}

let refreshing: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getSession()?.refreshToken
  if (!refreshToken) return null
  try {
    const response = await axios.post(
      `${api.defaults.baseURL}/auth/refresh`,
      { refreshToken },
      { headers: { 'Content-Type': 'application/json' }, timeout: 15_000 },
    )
    const payload = unwrapApi<LoginResponse>(response)
    if (!payload?.accessToken || !payload?.refreshToken || !payload?.user) return null
    const next = toAuthSession(payload)
    if (!isValidAuthSession(next)) return null
    setSession(next)
    return next.accessToken
  } catch {
    return null
  }
}

function ensureFreshAccessToken(): Promise<string | null> {
  refreshing ??= refreshAccessToken().finally(() => {
    refreshing = null
  })
  return refreshing
}

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (isPublicAuthUrl(config.url)) return config

  let session = getSession()
  if (!session?.accessToken) return config

  if (accessTokenNeedsRefresh(session.accessToken) && session.refreshToken) {
    const token = await ensureFreshAccessToken()
    if (!token) {
      forceLogoutToLogin('session_expired')
      const err = new Error('Your session has expired. Please sign in again.') as Error & { code?: string }
      err.code = 'ERR_SESSION_EXPIRED'
      return Promise.reject(err)
    }
    session = getSession()
  }

  const access = session?.accessToken
  if (access) config.headers.Authorization = `Bearer ${access}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    if (error.response?.status !== 401 || !request) {
      return Promise.reject(error)
    }

    if (isPublicAuthUrl(request.url)) {
      return Promise.reject(error)
    }

    if (request._retry) {
      forceLogoutToLogin('session_expired')
      return Promise.reject(error)
    }

    if (!getSession()?.refreshToken) {
      forceLogoutToLogin('session_expired')
      return Promise.reject(error)
    }

    request._retry = true
    const token = await ensureFreshAccessToken()
    if (!token) {
      forceLogoutToLogin('session_expired')
      return Promise.reject(error)
    }

    request.headers.Authorization = `Bearer ${token}`
    return api(request)
  },
)

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { getSession, onAuthSessionChange, setSession, toAuthSession, type AuthSession } from '@/lib/api-client'
import { authApi } from '@/services/api'

type AuthValue = {
  session: AuthSession | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  hasPermission: (permission: string) => boolean
  hasRole: (role: string) => boolean
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setCurrent] = useState<AuthSession | null>(getSession)

  useEffect(() => {
    return onAuthSessionChange((next) => {
      setCurrent(next)
      if (!next) {
        void queryClient.cancelQueries()
        queryClient.clear()
      }
    })
  }, [queryClient])

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password)
    const next = toAuthSession(result)
    setSession(next)
    setCurrent(next)
  }, [])

  const logout = useCallback(async () => {
    try {
      if (session?.refreshToken) await authApi.logout(session.refreshToken)
    } catch {
      // ignore logout API failures
    } finally {
      setSession(null)
      setCurrent(null)
      await queryClient.cancelQueries()
      queryClient.clear()
    }
  }, [queryClient, session?.refreshToken])

  const value = useMemo<AuthValue>(
    () => ({
      session,
      isAuthenticated: !!session?.accessToken,
      login,
      logout,
      hasPermission: (permission) => session?.user.permissions?.includes(permission) ?? false,
      hasRole: (role) => session?.user.roles?.includes(role) ?? false,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
  return <>{children}</>
}

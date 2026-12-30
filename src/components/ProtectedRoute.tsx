import { PageLoading } from '@/components/ui/LoadingSkeleton'
import { useAuth } from '@/context/AuthContext'
import type { LoginState } from '@/types'
import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

function LoginRedirect() {
  const { pathname } = useLocation()
  const message = pathname === '/dashboard' ? 'Please log in to see your dashboard.' : 'Please log in to continue.'
  const state: LoginState = { from: pathname, message }
  return <Navigate to="/login" replace state={state} />
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth()
  if (user) return children
  return ready ? <LoginRedirect /> : <PageLoading />
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth()
  if (!user) return ready ? <LoginRedirect /> : <PageLoading />
  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }
  return children
}

export function GuestRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const from = (useLocation().state as LoginState | null)?.from
  if (user) {
    return <Navigate to={from ?? (user.role === 'admin' ? '/admin' : '/engine')} replace />
  }
  return children
}

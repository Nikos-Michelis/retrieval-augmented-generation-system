import { createContext, useContext, useState, type ReactNode } from 'react'
import { isDemo } from '@/common/api/client'

export type AuthUser = { name: string; email?: string }

type AuthValue = { user: AuthUser | null; signIn: () => void; signOut: () => void }

// Not a real login: it protects nothing. RAG-21 replaces signIn and signOut with the API's Entra ID login.
const DEMO_USER: AuthUser = { name: 'Demo User', ...(isDemo && { email: 'demo.user@example.com' }) }
const DEMO_KEY = 'doc-web-ui.demo-session.v1'

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(() => (sessionStorage.getItem(DEMO_KEY) ? DEMO_USER : null))

  function signIn(): void {
    sessionStorage.setItem(DEMO_KEY, '1')
    setUser(DEMO_USER)
  }

  function signOut(): void {
    sessionStorage.clear() // the conversations too
    // A new page load, as with a real login: it also drops the documents and answers in memory.
    window.location.assign('/')
  }

  return <AuthContext value={{ user, signIn, signOut }}>{children}</AuthContext>
}

export function useAuth(): AuthValue {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>')
  return auth
}

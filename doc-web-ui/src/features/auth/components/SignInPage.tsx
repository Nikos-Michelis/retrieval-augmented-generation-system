import { Link, Navigate, useLocation } from 'react-router'
import { Logo } from '@/common/components/layout/Logo'
import { APP_NAME } from '@/common/utils/appName'
import { useAuth } from '../context/AuthContext'
import { SignInButton } from './SignInButton'

function returnPath(state: unknown): string {
  const from = state && typeof state === 'object' && 'from' in state ? state.from : null
  return typeof from === 'string' ? from : '/'
}

export function SignInPage() {
  const { user } = useAuth()
  const { state } = useLocation()

  if (user) return <Navigate to={returnPath(state)} replace />

  return (
    <div className="m-auto flex w-full max-w-md flex-col items-center gap-6 py-12">
      <title>{`Sign in · ${APP_NAME}`}</title>
      <Link
        to="/"
        aria-label={`${APP_NAME} home page`}
        className="rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Logo className="size-14" />
      </Link>
      <h1 className="text-center text-2xl font-semibold tracking-tight text-balance">Sign in to continue</h1>
      <SignInButton />
    </div>
  )
}

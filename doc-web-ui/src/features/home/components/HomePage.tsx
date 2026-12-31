import { APP_NAME } from '@/common/utils/appName'
import { useAuth } from '@/features/auth/context/AuthContext'
import { AskHome } from './AskHome'
import { Welcome } from './welcome/Welcome'

/** Signed out, it explains the app. Signed in, it is the place to ask. */
export function HomePage() {
  const { user } = useAuth()
  return (
    <>
      <title>{APP_NAME}</title>
      {user ? <AskHome /> : <Welcome />}
    </>
  )
}

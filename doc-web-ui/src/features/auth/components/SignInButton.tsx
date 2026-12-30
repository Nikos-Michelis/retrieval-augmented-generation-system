import { Button } from '@/common/components/ui/button'
import { useAuth } from '../context/AuthContext'
import { MicrosoftLogo } from './MicrosoftLogo'

export function SignInButton() {
  const { signIn } = useAuth()

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Button size="lg" onClick={signIn}>
        <MicrosoftLogo />
        Sign in with Microsoft
      </Button>
      <p className="text-sm text-pretty text-muted-foreground">
        Demo: Microsoft sign-in is not connected yet. The button opens the app as a demo user.
      </p>
    </div>
  )
}

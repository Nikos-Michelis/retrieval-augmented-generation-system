import { LogOutIcon } from 'lucide-react'
import { Button } from '@/common/components/ui/button'
import { UserAvatar } from '@/common/components/user/UserAvatar'
import { useAuth } from '@/features/auth/context/AuthContext'
import { SettingsSection } from './SettingsSection'
import { ThemeChoice } from './ThemeChoice'

export function AccountSettings() {
  const { user, signOut } = useAuth()
  if (!user) return null

  return (
    <div className="flex flex-col gap-10">
      <SettingsSection id="profile" title="Profile">
        <div className="flex items-center gap-4 rounded-lg border bg-card p-4">
          <UserAvatar name={user.name} className="size-12 rounded-lg" />
          <div className="min-w-0">
            <p className="font-medium">{user.name}</p>
            {user.email ? <p className="text-sm break-all text-muted-foreground">{user.email}</p> : null}
          </div>
        </div>
        {/* Change this text when RAG-21 adds the real login. */}
        <p className="text-sm text-pretty text-muted-foreground">
          This is a demo user, because Microsoft sign-in is not connected yet. Once it is, your name and email come from
          your Microsoft account, and you change them there.
        </p>
      </SettingsSection>
      <SettingsSection
        id="theme"
        title="Theme"
        description="Kept in this browser."
        action={<ThemeChoice labelledBy="theme" />}
      />
      <SettingsSection
        id="sign-out"
        title="Sign out"
        description="Also removes your conversations from this browser tab."
        action={
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOutIcon />
            Sign out
          </Button>
        }
      />
    </div>
  )
}

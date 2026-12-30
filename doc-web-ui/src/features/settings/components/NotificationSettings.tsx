import { hasNotifications } from '@/common/api/notifications'
import { useNotifications } from '@/common/hooks/useNotifications'
import { NotificationKinds } from './NotificationKinds'
import { SettingsSection } from './SettingsSection'

export function NotificationSettings() {
  const { kinds, setKind } = useNotifications()

  if (!hasNotifications) {
    return (
      <SettingsSection
        id="kinds"
        title="Notifications are not available yet"
        description="The API does not send any. You can see the status of each document on the Documents page."
      />
    )
  }

  return (
    <SettingsSection
      id="kinds"
      title="What you want to hear about"
      description="You see these under the bell at the top, not by email. Your choice is kept in this browser."
    >
      <NotificationKinds kinds={kinds} onChange={setKind} />
    </SettingsSection>
  )
}

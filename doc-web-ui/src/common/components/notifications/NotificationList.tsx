import type { Notification } from '@/common/api/notifications'
import { NotificationItem } from './NotificationItem'

type Props = {
  notifications: (Notification & { isRead: boolean })[]
  isPending: boolean
  error: string | null
  onOpen: (id: string) => void
}

export function NotificationList({ notifications, isPending, error, onOpen }: Props) {
  if (isPending) return <p className="p-4 text-sm text-muted-foreground">Loading…</p>
  if (error) {
    return (
      <p role="alert" className="p-4 text-sm font-medium">
        {error}
      </p>
    )
  }
  if (notifications.length === 0) return <p className="p-4 text-sm text-muted-foreground">You have no notifications.</p>

  return (
    <ul aria-labelledby="notifications" className="divide-y">
      {notifications.map((notification) => (
        <li key={notification.id}>
          <NotificationItem notification={notification} onOpen={() => onOpen(notification.id)} />
        </li>
      ))}
    </ul>
  )
}

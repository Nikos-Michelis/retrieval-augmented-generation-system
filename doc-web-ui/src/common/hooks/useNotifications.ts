import { useQuery, useQueryClient } from '@tanstack/react-query'
import { errorMessage } from '../api/errorMessage'
import {
  notificationSettingsQuery,
  notificationsQuery,
  saveSettings,
  type NotificationKind,
  type NotificationSettings,
} from '../api/notifications'

/** The notifications of the kinds that the user wants, and what they have read. */
export function useNotifications() {
  const queryClient = useQueryClient()
  const { data = [], isPending, error } = useQuery(notificationsQuery)
  const { data: settings } = useQuery(notificationSettingsQuery)

  const notifications = data
    .filter(({ kind }) => settings.kinds[kind])
    .map((notification) => ({ ...notification, isRead: settings.readIds.includes(notification.id) }))
  const unreadCount = notifications.filter(({ isRead }) => !isRead).length

  function update(change: (current: NotificationSettings) => NotificationSettings): void {
    const next = change(queryClient.getQueryData(notificationSettingsQuery.queryKey) ?? settings)
    saveSettings(next)
    queryClient.setQueryData(notificationSettingsQuery.queryKey, next)
  }

  function setKind(kind: NotificationKind, isOn: boolean): void {
    update((current) => ({ ...current, kinds: { ...current.kinds, [kind]: isOn } }))
  }

  function markRead(ids: string[]): void {
    update((current) => ({ ...current, readIds: [...new Set([...current.readIds, ...ids])] }))
  }

  return {
    notifications,
    unreadCount,
    kinds: settings.kinds,
    setKind,
    markRead,
    markAllRead: () => markRead(notifications.map(({ id }) => id)),
    isPending,
    error: error && errorMessage(error),
  }
}

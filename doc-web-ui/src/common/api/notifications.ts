import { queryOptions } from '@tanstack/react-query'
import { apiClient, isDemo } from './client'

export type NotificationKind = 'ready' | 'failed' | 'newGuide'

export type Notification = {
  id: string
  kind: NotificationKind
  documentId: string
  fileName: string
  projectName: string
  createdAt: string
}

/** The API has no notifications, so only the demo data has them. */
export const hasNotifications = isDemo

const REFRESH_MS = 5000

/** Its path is a proposal. The newest one comes first. */
export const notificationsQuery = queryOptions({
  queryKey: ['notifications'],
  queryFn: async (): Promise<Notification[]> => (await apiClient.get<Notification[]>('/notifications')).data,
  enabled: hasNotifications,
  refetchInterval: REFRESH_MS,
})

/** Kept in this browser, because the API has no place for them. */
export type NotificationSettings = { kinds: Record<NotificationKind, boolean>; readIds: string[] }

const STORAGE_KEY = 'doc-web-ui.notifications.v1'
const DEFAULTS: NotificationSettings = { kinds: { ready: true, failed: true, newGuide: true }, readIds: [] }

function loadSettings(): NotificationSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? { ...DEFAULTS, ...JSON.parse(stored) } : DEFAULTS
  } catch {
    return DEFAULTS
  }
}

export function saveSettings(settings: NotificationSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Storage is not available. The settings still count until the page closes.
  }
}

export const notificationSettingsQuery = queryOptions({
  queryKey: ['notification-settings'],
  queryFn: loadSettings,
  initialData: loadSettings,
  staleTime: Infinity,
  gcTime: Infinity,
})

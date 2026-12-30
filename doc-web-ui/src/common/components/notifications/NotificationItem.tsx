import { CircleCheckIcon, CircleXIcon, FilePlusIcon } from 'lucide-react'
import { Link } from 'react-router'
import type { Notification } from '@/common/api/notifications'
import { formatDate } from '@/common/utils/formatDate'

const KINDS = {
  ready: {
    Icon: CircleCheckIcon,
    color: 'text-green-700 dark:text-green-400',
    title: () => 'Ready to answer questions',
  },
  failed: { Icon: CircleXIcon, color: 'text-red-700 dark:text-red-400', title: () => 'Could not be processed' },
  newGuide: {
    Icon: FilePlusIcon,
    color: 'text-muted-foreground',
    title: (projectName: string) => `New guide in ${projectName}`,
  },
} as const

type Props = { notification: Notification & { isRead: boolean }; onOpen: () => void }

export function NotificationItem({ notification, onOpen }: Props) {
  const { kind, documentId, fileName, projectName, createdAt, isRead } = notification
  const { Icon, color, title } = KINDS[kind]

  return (
    <Link
      to={`/documents/${documentId}`}
      onClick={onOpen}
      className="flex items-start gap-3 p-4 text-sm outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      <Icon aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${color}`} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={isRead ? undefined : 'font-semibold'}>{title(projectName)}</span>
        <span className="break-all text-muted-foreground">{fileName}</span>
        <time dateTime={createdAt} className="text-xs text-muted-foreground">
          {formatDate(createdAt)}
        </time>
      </span>
      {isRead ? null : (
        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-foreground">
          <span className="sr-only">Unread</span>
        </span>
      )}
    </Link>
  )
}

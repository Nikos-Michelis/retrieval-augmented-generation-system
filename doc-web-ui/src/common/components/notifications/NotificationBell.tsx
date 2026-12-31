import { BellIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useDialog } from '@/common/hooks/useDialog'
import { useNotifications } from '@/common/hooks/useNotifications'
import { Button } from '../ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { NotificationList } from './NotificationList'

export function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead, isPending, error } = useNotifications()
  const { isOpen, setIsOpen, finish } = useDialog()

  function open(id: string): void {
    markRead([id])
    finish()
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="relative"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        >
          <BellIcon />
          {unreadCount > 0 ? (
            <span className="absolute -top-0.5 -right-0.5 touch:top-1 touch:right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground tabular-nums">
              {unreadCount}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={8}
        aria-labelledby="notifications"
        className="w-88 max-w-[calc(100vw-1rem)] p-0"
      >
        <div className="flex min-h-12 items-center justify-between gap-4 border-b px-4 py-2">
          <h2 id="notifications" className="text-sm font-medium">
            Notifications
          </h2>
          {unreadCount > 0 ? (
            <Button variant="ghost" size="sm" className="-mr-2" onClick={markAllRead}>
              Mark all as read
            </Button>
          ) : null}
        </div>
        <div className="max-h-[min(24rem,60vh)] overflow-y-auto">
          <NotificationList notifications={notifications} isPending={isPending} error={error} onOpen={open} />
        </div>
        <div className="border-t p-2">
          <Button variant="ghost" size="sm" className="w-full" asChild>
            <Link to="/settings/notifications" onClick={finish}>
              Notification settings
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

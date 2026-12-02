import { Bell } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useApp } from '@/context/app-context'
import { formatDateTime } from '@/lib/format'

function NotificationsMenu() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp()
  const unreadCount = notifications.filter((item) => !item.read).length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications (${unreadCount} unread)`}>
          <Bell />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-4 min-w-4 justify-center px-1 text-[10px]">{unreadCount}</Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between pr-1">
          <DropdownMenuLabel>Notifications</DropdownMenuLabel>
          <Button variant="ghost" size="xs" disabled={unreadCount === 0} onClick={markAllNotificationsRead}>
            Mark all as read
          </Button>
        </div>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <p className="p-4 text-center text-sm text-muted-foreground">You're all caught up.</p>
        ) : (
          <ScrollArea className="max-h-80 overflow-y-auto">
            {notifications.map((item) => (
              <DropdownMenuItem
                key={item.id}
                className="flex-col items-start gap-0.5"
                onSelect={(event) => {
                  event.preventDefault()
                  markNotificationRead(item.id)
                }}
              >
                <span className={item.read ? 'text-muted-foreground' : 'font-medium'}>
                  {!item.read && <span className="mr-2 inline-block size-2 rounded-full bg-primary" />}
                  {item.message}
                </span>
                <span className="text-xs text-muted-foreground">{formatDateTime(item.createdAt)}</span>
              </DropdownMenuItem>
            ))}
          </ScrollArea>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default NotificationsMenu

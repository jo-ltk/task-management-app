import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials } from '@/lib/format'
import type { User } from '@/types/user'

interface UserAvatarProps {
  user: User
  showName?: boolean
}

function UserAvatar({ user, showName = false }: UserAvatarProps) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar className="size-6 shrink-0">
        <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
      </Avatar>
      {showName && <span className="min-w-0 truncate text-sm">{user.name}</span>}
    </span>
  )
}

export default UserAvatar

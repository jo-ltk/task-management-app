import { Badge } from '@/components/ui/badge'
import { priorityLabels, roleLabels } from '@/lib/task-options'
import type { TaskPriority } from '@/types/task'
import type { Role } from '@/types/user'

const priorityVariant = { low: 'secondary', medium: 'outline', high: 'destructive' } as const

export function PriorityBadge({ priority, className }: { priority: TaskPriority; className?: string }) {
  return (
    <Badge variant={priorityVariant[priority]} className={className}>
      {priorityLabels[priority]}
    </Badge>
  )
}

export function RoleBadge({ role }: { role: Role }) {
  return <Badge variant={role === 'admin' ? 'default' : 'secondary'}>{roleLabels[role]}</Badge>
}

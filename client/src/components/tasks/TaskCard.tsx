import { CalendarDays } from 'lucide-react'
import TaskActionsMenu from '@/components/tasks/TaskActionsMenu'
import UserAvatar from '@/components/shared/UserAvatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'
import { priorityBadgeVariant, priorityLabels } from '@/lib/task-options'
import type { Task } from '@/types/task'

export interface TaskHandlers {
  onOpen: (task: Task) => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

interface TaskCardProps extends TaskHandlers {
  task: Task
}

function TaskCard({ task, onOpen, onEdit, onDelete }: TaskCardProps) {
  const { users } = useApp()
  const assignee = users.find((user) => user.id === task.assigneeId)

  return (
    <Card className="cursor-pointer border-border/70 bg-card py-3 shadow-[0_1px_4px_rgb(16_20_10/5%)] transition-colors hover:border-primary/40 hover:bg-card" onClick={() => onOpen(task)}>
      <CardContent className="grid gap-2 px-3">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm leading-snug font-medium">{task.title}</h4>
          <TaskActionsMenu task={task} onEdit={onEdit} onDelete={onDelete} />
        </div>

        {task.description && <p className="line-clamp-2 text-sm text-muted-foreground">{task.description}</p>}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant={priorityBadgeVariant[task.priority]}>{priorityLabels[task.priority]}</Badge>
          {assignee ? (
            <UserAvatar user={assignee} showName />
          ) : (
            <span className="text-sm text-muted-foreground">Unassigned</span>
          )}
        </div>

        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <CalendarDays className="size-3" /> Created {formatDate(task.createdAt)}
        </p>
        {task.dueDate && <p className="flex items-center gap-1 text-xs text-muted-foreground"><CalendarDays className="size-3" /> Due {formatDate(task.dueDate)}</p>}
      </CardContent>
    </Card>
  )
}

export default TaskCard

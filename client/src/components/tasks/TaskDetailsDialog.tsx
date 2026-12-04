import { Pencil, Trash2 } from 'lucide-react'
import UserAvatar from '@/components/shared/UserAvatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'
import { priorityBadgeVariant, priorityLabels, statusLabels } from '@/lib/task-options'
import type { Task } from '@/types/task'

interface TaskDetailsDialogProps {
  task: Task | null
  onClose: () => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

function TaskDetailsDialog({ task, onClose, onEdit, onDelete }: TaskDetailsDialogProps) {
  const { users, projects, canEditTask, canDeleteTask } = useApp()
  const assignee = users.find((user) => user.id === task?.assigneeId)
  const project = projects.find((item) => item.id === task?.projectId)

  return (
    <Dialog open={task !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {task && (
          <>
            <DialogHeader>
              <DialogTitle>{task.title}</DialogTitle>
              <DialogDescription>{project?.name}</DialogDescription>
            </DialogHeader>

            <p className="text-sm whitespace-pre-wrap">{task.description || 'No description.'}</p>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <Badge variant="secondary">{statusLabels[task.status]}</Badge>
                </dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Priority</dt>
                <dd>
                  <Badge variant={priorityBadgeVariant[task.priority]}>{priorityLabels[task.priority]}</Badge>
                </dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Assignee</dt>
                <dd>{assignee ? <UserAvatar user={assignee} showName /> : 'Unassigned'}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Due date</dt>
                <dd>{task.dueDate ? formatDate(task.dueDate) : 'Not set'}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="text-muted-foreground">Created</dt>
                <dd>{formatDate(task.createdAt)}</dd>
              </div>
            </dl>

            {(canEditTask(task) || canDeleteTask(task)) && (
              <DialogFooter>
                {canDeleteTask(task) && (
                  <Button variant="outline" onClick={() => onDelete(task)}>
                    <Trash2 /> Delete
                  </Button>
                )}
                {canEditTask(task) && (
                  <Button onClick={() => onEdit(task)}>
                    <Pencil /> Edit
                  </Button>
                )}
              </DialogFooter>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default TaskDetailsDialog

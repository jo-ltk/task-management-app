import { Pencil, Trash2 } from 'lucide-react'
import { PriorityBadge } from '@/components/shared/badges'
import DetailItem from '@/components/shared/DetailItem'
import UserAvatar from '@/components/shared/UserAvatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'
import { statusLabels } from '@/lib/task-options'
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
  const canEdit = task !== null && canEditTask(task)
  const canDelete = task !== null && canDeleteTask(task)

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
              <DetailItem label="Status">
                <Badge variant="secondary">{statusLabels[task.status]}</Badge>
              </DetailItem>
              <DetailItem label="Priority">
                <PriorityBadge priority={task.priority} />
              </DetailItem>
              <DetailItem label="Assignee">{assignee ? <UserAvatar user={assignee} showName /> : 'Unassigned'}</DetailItem>
              <DetailItem label="Due date">{task.dueDate ? formatDate(task.dueDate) : 'Not set'}</DetailItem>
              <DetailItem label="Created">{formatDate(task.createdAt)}</DetailItem>
            </dl>

            {(canEdit || canDelete) && (
              <DialogFooter>
                {canDelete && (
                  <Button variant="outline" onClick={() => onDelete(task)}>
                    <Trash2 /> Delete
                  </Button>
                )}
                {canEdit && (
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

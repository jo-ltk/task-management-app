import TaskActionsMenu from '@/components/tasks/TaskActionsMenu'
import UserAvatar from '@/components/shared/UserAvatar'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'
import { priorityBadgeVariant, priorityLabels, statusLabels, statuses } from '@/lib/task-options'
import type { TaskHandlers } from '@/components/tasks/TaskCard'
import type { Task, TaskStatus } from '@/types/task'

interface TaskListTableProps extends TaskHandlers {
  tasks: Task[]
}

function TaskListTable({ tasks, onOpen, onEdit, onDelete }: TaskListTableProps) {
  const { users, changeTaskStatus } = useApp()

  const changeStatus = (task: Task, status: TaskStatus) => {
    if (status !== task.status) void changeTaskStatus(task.id, status)
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Task</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Assignee</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Due date</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => {
            const assignee = users.find((user) => user.id === task.assigneeId)
            return (
              <TableRow key={task.id}>
                <TableCell className="max-w-64">
                  <button type="button" className="text-left font-medium hover:underline" onClick={() => onOpen(task)}>
                    {task.title}
                  </button>
                  {task.description && <p className="truncate text-sm text-muted-foreground">{task.description}</p>}
                </TableCell>
                <TableCell>
                  <Select value={task.status} onValueChange={(value) => changeStatus(task, value as TaskStatus)}>
                    <SelectTrigger size="sm" className="w-36" aria-label={`Status of ${task.title}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {statusLabels[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Badge variant={priorityBadgeVariant[task.priority]}>{priorityLabels[task.priority]}</Badge>
                </TableCell>
                <TableCell>
                  {assignee ? (
                    <UserAvatar user={assignee} showName />
                  ) : (
                    <span className="text-sm text-muted-foreground">Unassigned</span>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(task.createdAt)}</TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{task.dueDate ? formatDate(task.dueDate) : '—'}</TableCell>
                <TableCell>
                  <TaskActionsMenu task={task} onEdit={onEdit} onDelete={onDelete} />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

export default TaskListTable

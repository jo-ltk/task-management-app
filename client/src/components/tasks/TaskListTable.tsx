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
    <div className="space-y-3 md:rounded-lg md:border">
      <ul className="grid gap-3 md:hidden">
        {tasks.map((task) => {
          const assignee = users.find((user) => user.id === task.assigneeId)
          return (
            <li key={task.id}>
              <article className="min-w-0 rounded-lg border border-still-ink/10 bg-still-paper p-3 shadow-[0_2px_8px_rgb(16_20_10/4%)]">
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <button type="button" className="block max-w-full break-words text-left text-sm font-medium hover:underline" onClick={() => onOpen(task)}>
                      {task.title}
                    </button>
                    {task.description && <p className="mt-1 line-clamp-2 break-words text-xs text-muted-foreground">{task.description}</p>}
                  </div>
                  <TaskActionsMenu task={task} onEdit={onEdit} onDelete={onDelete} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="min-w-0">
                    <p className="mb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Status</p>
                    <Select value={task.status} onValueChange={(value) => changeStatus(task, value as TaskStatus)}>
                      <SelectTrigger size="sm" className="w-full" aria-label={`Status of ${task.title}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {statuses.map((status) => (
                          <SelectItem key={status} value={status}>{statusLabels[status]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="min-w-0">
                    <p className="mb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Priority</p>
                    <Badge variant={priorityBadgeVariant[task.priority]}>{priorityLabels[task.priority]}</Badge>
                  </div>
                </div>

                <div className="mt-3 grid min-w-0 grid-cols-2 gap-3 border-t border-still-ink/10 pt-3 text-xs">
                  <div className="min-w-0">
                    <p className="mb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Assignee</p>
                    {assignee ? <UserAvatar user={assignee} showName /> : <span className="text-muted-foreground">Unassigned</span>}
                  </div>
                  <div className="min-w-0 text-right">
                    <p className="mb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Due date</p>
                    <span className="text-muted-foreground">{task.dueDate ? formatDate(task.dueDate) : 'No due date'}</span>
                  </div>
                </div>
              </article>
            </li>
          )
        })}
      </ul>

      <div className="hidden overflow-x-auto md:block">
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
    </div>
  )
}

export default TaskListTable

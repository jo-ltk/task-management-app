import TaskActionsMenu from '@/components/tasks/TaskActionsMenu'
import { PriorityBadge } from '@/components/shared/badges'
import { MobileCard, MobileField } from '@/components/shared/MobileCard'
import OptionSelect from '@/components/shared/OptionSelect'
import UserAvatar from '@/components/shared/UserAvatar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'
import { statusOptions } from '@/lib/task-options'
import type { TaskHandlers } from '@/components/tasks/TaskCard'
import type { Task, TaskStatus } from '@/types/task'

interface TaskListTableProps extends TaskHandlers {
  tasks: Task[]
}

function TaskListTable({ tasks, onOpen, onEdit, onDelete }: TaskListTableProps) {
  const { users, changeTaskStatus } = useApp()

  const statusSelect = (task: Task, className: string) => (
    <OptionSelect
      value={task.status}
      onChange={(value) => {
        if (value !== task.status) void changeTaskStatus(task.id, value as TaskStatus)
      }}
      options={statusOptions}
      size="sm"
      className={className}
      label={`Status of ${task.title}`}
    />
  )

  const assigneeOf = (task: Task) => {
    const assignee = users.find((user) => user.id === task.assigneeId)
    return assignee ? <UserAvatar user={assignee} showName /> : null
  }

  return (
    <div className="space-y-3 md:rounded-lg md:border">
      <ul className="grid gap-3 md:hidden">
        {tasks.map((task) => (
          <li key={task.id}>
            <MobileCard>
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
                <MobileField label="Status">{statusSelect(task, 'w-full')}</MobileField>
                <MobileField label="Priority">
                  <PriorityBadge priority={task.priority} />
                </MobileField>
              </div>

              <div className="mt-3 grid min-w-0 grid-cols-2 gap-3 border-t border-still-ink/10 pt-3 text-xs">
                <MobileField label="Assignee">
                  {assigneeOf(task) ?? <span className="text-muted-foreground">Unassigned</span>}
                </MobileField>
                <MobileField label="Due date" className="text-right">
                  <span className="text-muted-foreground">{task.dueDate ? formatDate(task.dueDate) : 'No due date'}</span>
                </MobileField>
              </div>
            </MobileCard>
          </li>
        ))}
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
            {tasks.map((task) => (
              <TableRow key={task.id}>
                <TableCell className="max-w-64">
                  <button type="button" className="text-left font-medium hover:underline" onClick={() => onOpen(task)}>
                    {task.title}
                  </button>
                  {task.description && <p className="truncate text-sm text-muted-foreground">{task.description}</p>}
                </TableCell>
                <TableCell>{statusSelect(task, 'w-36')}</TableCell>
                <TableCell>
                  <PriorityBadge priority={task.priority} />
                </TableCell>
                <TableCell>
                  {assigneeOf(task) ?? <span className="text-sm text-muted-foreground">Unassigned</span>}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(task.createdAt)}</TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{task.dueDate ? formatDate(task.dueDate) : '—'}</TableCell>
                <TableCell>
                  <TaskActionsMenu task={task} onEdit={onEdit} onDelete={onDelete} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export default TaskListTable

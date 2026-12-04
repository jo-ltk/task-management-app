import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { emptyFilters, type TaskFilters } from '@/lib/task-filters'
import { priorities, priorityLabels, statusLabels, statuses } from '@/lib/task-options'
import type { TaskPriority, TaskStatus } from '@/types/task'
import type { User } from '@/types/user'

interface TaskFiltersBarProps {
  filters: TaskFilters
  onChange: (filters: TaskFilters) => void
  members: User[]
  showStatus: boolean // the board already groups by status
}

function TaskFiltersBar({ filters, onChange, members, showStatus }: TaskFiltersBarProps) {
  const isFiltered = filters.assigneeId !== 'all' || filters.priority !== 'all' || (showStatus && filters.status !== 'all')

  return (
    <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
      <Select value={filters.assigneeId} onValueChange={(assigneeId) => onChange({ ...filters, assigneeId })}>
        <SelectTrigger className="w-full sm:w-40" aria-label="Filter by assignee">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All assignees</SelectItem>
          <SelectItem value="unassigned">Unassigned</SelectItem>
          {members.map((member) => (
            <SelectItem key={member.id} value={member.id}>
              {member.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.priority}
        onValueChange={(priority) => onChange({ ...filters, priority: priority as TaskPriority | 'all' })}
      >
        <SelectTrigger className="w-full sm:w-36" aria-label="Filter by priority">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All priorities</SelectItem>
          {priorities.map((priority) => (
            <SelectItem key={priority} value={priority}>
              {priorityLabels[priority]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {showStatus && (
        <Select
          value={filters.status}
          onValueChange={(status) => onChange({ ...filters, status: status as TaskStatus | 'all' })}
        >
          <SelectTrigger className="w-full sm:w-36" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {statuses.map((status) => (
              <SelectItem key={status} value={status}>
                {statusLabels[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select value={filters.sortBy} onValueChange={(sortBy) => onChange({ ...filters, sortBy: sortBy as TaskFilters['sortBy'] })}>
        <SelectTrigger className="w-full sm:w-36" aria-label="Sort tasks by"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="position">Board order</SelectItem>
          <SelectItem value="dueDate">Due date</SelectItem>
          <SelectItem value="priority">Priority</SelectItem>
          <SelectItem value="createdAt">Created date</SelectItem>
          <SelectItem value="title">Title</SelectItem>
        </SelectContent>
      </Select>
      <Select value={filters.sortDirection} onValueChange={(sortDirection) => onChange({ ...filters, sortDirection: sortDirection as TaskFilters['sortDirection'] })}>
        <SelectTrigger className="w-full sm:w-32" aria-label="Sort direction"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="asc">Ascending</SelectItem><SelectItem value="desc">Descending</SelectItem></SelectContent>
      </Select>

      {isFiltered && (
        <Button className="col-span-2 justify-self-start sm:col-auto" variant="ghost" size="sm" onClick={() => onChange(emptyFilters)}>
          <X /> Clear filters
        </Button>
      )}
    </div>
  )
}

export default TaskFiltersBar

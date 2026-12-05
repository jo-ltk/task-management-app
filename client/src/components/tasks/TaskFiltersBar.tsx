import { X } from 'lucide-react'
import OptionSelect from '@/components/shared/OptionSelect'
import { Button } from '@/components/ui/button'
import { emptyFilters, type TaskFilters } from '@/lib/task-filters'
import { priorityOptions, statusOptions } from '@/lib/task-options'
import type { User } from '@/types/user'

const sortOptions = [
  { value: 'position', label: 'Board order' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'createdAt', label: 'Created date' },
  { value: 'title', label: 'Title' },
]

const directionOptions = [
  { value: 'asc', label: 'Ascending' },
  { value: 'desc', label: 'Descending' },
]

interface TaskFiltersBarProps {
  filters: TaskFilters
  onChange: (filters: TaskFilters) => void
  members: User[]
  showStatus: boolean // the board already groups by status
}

function TaskFiltersBar({ filters, onChange, members, showStatus }: TaskFiltersBarProps) {
  const isFiltered = filters.assigneeId !== 'all' || filters.priority !== 'all' || (showStatus && filters.status !== 'all')
  const assigneeOptions = [
    { value: 'all', label: 'All assignees' },
    { value: 'unassigned', label: 'Unassigned' },
    ...members.map((member) => ({ value: member.id, label: member.name })),
  ]

  const update = (changes: Partial<TaskFilters>) => onChange({ ...filters, ...changes })

  return (
    <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
      <OptionSelect
        value={filters.assigneeId}
        onChange={(assigneeId) => update({ assigneeId })}
        options={assigneeOptions}
        className="w-full sm:w-40"
        label="Filter by assignee"
      />
      <OptionSelect
        value={filters.priority}
        onChange={(priority) => update({ priority: priority as TaskFilters['priority'] })}
        options={[{ value: 'all', label: 'All priorities' }, ...priorityOptions]}
        className="w-full sm:w-36"
        label="Filter by priority"
      />
      {showStatus && (
        <OptionSelect
          value={filters.status}
          onChange={(status) => update({ status: status as TaskFilters['status'] })}
          options={[{ value: 'all', label: 'All statuses' }, ...statusOptions]}
          className="w-full sm:w-36"
          label="Filter by status"
        />
      )}
      <OptionSelect
        value={filters.sortBy}
        onChange={(sortBy) => update({ sortBy: sortBy as TaskFilters['sortBy'] })}
        options={sortOptions}
        className="w-full sm:w-36"
        label="Sort tasks by"
      />
      <OptionSelect
        value={filters.sortDirection}
        onChange={(sortDirection) => update({ sortDirection: sortDirection as TaskFilters['sortDirection'] })}
        options={directionOptions}
        className="w-full sm:w-32"
        label="Sort direction"
      />

      {isFiltered && (
        <Button className="col-span-2 justify-self-start sm:col-auto" variant="ghost" size="sm" onClick={() => onChange(emptyFilters)}>
          <X /> Clear filters
        </Button>
      )}
    </div>
  )
}

export default TaskFiltersBar

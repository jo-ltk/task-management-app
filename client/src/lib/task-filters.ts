import type { Task, TaskPriority, TaskStatus } from '@/types/task'

export interface TaskFilters {
  assigneeId: string // 'all' | 'unassigned' | user id
  priority: TaskPriority | 'all'
  status: TaskStatus | 'all'
  sortBy: 'position' | 'dueDate' | 'priority' | 'createdAt' | 'title'
  sortDirection: 'asc' | 'desc'
}

export const emptyFilters: TaskFilters = { assigneeId: 'all', priority: 'all', status: 'all', sortBy: 'position', sortDirection: 'asc' }

export function filterTasks(tasks: Task[], projectId: string, search: string, filters: TaskFilters) {
  const query = search.trim().toLowerCase()

  const filtered = tasks.filter((task) => {
    if (task.projectId !== projectId) return false
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false
    if (filters.status !== 'all' && task.status !== filters.status) return false
    if (filters.assigneeId === 'unassigned' && task.assigneeId !== null) return false
    if (filters.assigneeId !== 'all' && filters.assigneeId !== 'unassigned' && task.assigneeId !== filters.assigneeId) {
      return false
    }
    if (query && !`${task.title} ${task.description}`.toLowerCase().includes(query)) return false
    return true
  })
  if (filters.sortBy === 'position') return filtered
  const priorityOrder = { high: 0, medium: 1, low: 2 }
  return filtered.sort((a, b) => {
    let result = 0
    if (filters.sortBy === 'dueDate') result = (a.dueDate ?? '9999-12-31').localeCompare(b.dueDate ?? '9999-12-31')
    if (filters.sortBy === 'priority') result = priorityOrder[a.priority] - priorityOrder[b.priority]
    if (filters.sortBy === 'createdAt') result = a.createdAt.localeCompare(b.createdAt)
    if (filters.sortBy === 'title') result = a.title.localeCompare(b.title)
    return result * (filters.sortDirection === 'asc' ? 1 : -1)
  })
}

import type { Task, TaskPriority, TaskStatus } from '@/types/task'

export interface TaskFilters {
  assigneeId: string // 'all' | 'unassigned' | user id
  priority: TaskPriority | 'all'
  status: TaskStatus | 'all'
}

export const emptyFilters: TaskFilters = { assigneeId: 'all', priority: 'all', status: 'all' }

export function filterTasks(tasks: Task[], projectId: string, search: string, filters: TaskFilters) {
  const query = search.trim().toLowerCase()

  return tasks.filter((task) => {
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
}

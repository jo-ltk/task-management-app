import type { TaskPriority, TaskStatus } from '@/types/task'
import type { Role } from '@/types/user'

export interface Option {
  value: string
  label: string
}

export const statuses: TaskStatus[] = ['todo', 'in-progress', 'completed']

export const statusLabels: Record<TaskStatus, string> = {
  todo: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
}

export const priorityLabels: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export const roleLabels: Record<Role, string> = {
  admin: 'Admin',
  user: 'User',
}

export const statusOptions: Option[] = statuses.map((status) => ({ value: status, label: statusLabels[status] }))
export const priorityOptions: Option[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]
export const roleOptions: Option[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'user', label: 'User' },
]

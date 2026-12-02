import type { TaskPriority, TaskStatus } from '@/types/task'
import type { Role } from '@/types/user'

export const statuses: TaskStatus[] = ['todo', 'in-progress', 'completed']

export const priorities: TaskPriority[] = ['low', 'medium', 'high']

export const statusLabels: Record<TaskStatus, string> = {
  todo: 'Todo',
  'in-progress': 'In Progress',
  completed: 'Completed',
}

export const priorityLabels: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export const priorityBadgeVariant = {
  low: 'secondary',
  medium: 'outline',
  high: 'destructive',
} as const

export const roleLabels: Record<Role, string> = {
  admin: 'Admin',
  user: 'User',
}

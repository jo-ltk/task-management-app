import type { Task, TaskFormValues, TaskPosition, TaskStatus } from '@/types/task'
import { apiRequest } from './client'

export const listTasks = (projectId?: string) =>
  apiRequest<Task[]>('GET', projectId ? `/tasks?projectId=${encodeURIComponent(projectId)}` : '/tasks')

export const createTask = (values: TaskFormValues) => apiRequest<Task>('POST', '/tasks', values)

export const updateTask = (id: string, values: Partial<Omit<TaskFormValues, 'projectId'>>) =>
  apiRequest<Task>('PATCH', `/tasks/${id}`, values)

export const changeStatus = (id: string, status: TaskStatus) =>
  apiRequest<Task>('PATCH', `/tasks/${id}/status`, { status })

export const moveTask = (id: string, status: TaskStatus, position: number) =>
  apiRequest<{ task: Task; positions: TaskPosition[] }>('PATCH', `/tasks/${id}/move`, { status, position })

export const deleteTask = (id: string) => apiRequest<void>('DELETE', `/tasks/${id}`)

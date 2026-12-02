export type TaskStatus = 'todo' | 'in-progress' | 'completed'

export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assigneeId: string | null
  projectId: string
  createdAt: string
}

export type TaskFormValues = Omit<Task, 'id' | 'createdAt'>

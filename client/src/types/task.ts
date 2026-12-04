export type TaskStatus = 'todo' | 'in-progress' | 'completed'

export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  assigneeId: string | null
  projectId: string
  createdById: string | null
  position: number // order inside its status column
  createdAt: string
  updatedAt: string
}

export type TaskFormValues = Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'assigneeId' | 'projectId' | 'dueDate'>

export interface TaskPosition {
  id: string
  status: TaskStatus
  position: number
}

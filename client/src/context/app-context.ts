import { createContext, useContext } from 'react'
import type { Notification } from '@/types/notification'
import type { Project, ProjectFormValues } from '@/types/project'
import type { Task, TaskFormValues } from '@/types/task'
import type { Role, User, UserFormValues } from '@/types/user'

// Everything the UI reads or changes. A real API layer can replace the
// implementation in AppProvider without touching any component.
export interface AppContextValue {
  // session
  currentUser: User | null
  login: (email: string, remember: boolean) => string | null
  logout: () => void
  switchRole: (role: Role) => void

  // data
  users: User[]
  projects: Project[]
  tasks: Task[]
  notifications: Notification[]
  isLoading: boolean

  // global UI state
  selectedProjectId: string
  selectProject: (projectId: string) => void
  search: string
  setSearch: (value: string) => void

  // tasks
  addTask: (values: TaskFormValues) => void
  updateTask: (taskId: string, values: TaskFormValues) => void
  deleteTask: (taskId: string) => void
  moveTask: (activeId: string, overId: string) => void

  // projects
  addProject: (values: ProjectFormValues) => Project
  updateProject: (projectId: string, values: ProjectFormValues) => void
  deleteProject: (projectId: string) => void
  addMember: (projectId: string, userId: string) => void
  removeMember: (projectId: string, userId: string) => void

  // users
  addUser: (values: UserFormValues) => void
  updateUser: (userId: string, values: UserFormValues) => void
  toggleUserActive: (userId: string) => void

  // notifications
  markNotificationRead: (notificationId: string) => void
  markAllNotificationsRead: () => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const value = useContext(AppContext)
  if (!value) {
    throw new Error('useApp must be used inside AppProvider')
  }
  return value
}

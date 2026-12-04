import { createContext, useContext } from 'react'
import type { Notification } from '@/types/notification'
import type { Project, ProjectFormValues } from '@/types/project'
import type { Task, TaskFormValues, TaskStatus } from '@/types/task'
import type { Role, User, UserFormValues } from '@/types/user'

// Everything the UI reads or changes. AppProvider loads it from the API and
// keeps it in sync with Socket.IO events.
//
// Functions used by forms throw on failure so the form can show the error.
// The other actions show their errors in the banner (`actionError`).
export interface AppContextValue {
  // session
  currentUser: User | null
  isCheckingSession: boolean
  login: (email: string, password: string, remember: boolean) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (values: { name: string; email: string }) => Promise<void>

  // data
  users: User[]
  projects: Project[]
  tasks: Task[]
  notifications: Notification[]
  isLoading: boolean
  actionError: string | null
  clearActionError: () => void

  // global UI state
  selectedProjectId: string
  selectProject: (projectId: string) => void
  search: string
  setSearch: (value: string) => void

  // permissions (the API checks these too)
  isAdmin: boolean
  canEditTask: (task: Task) => boolean
  canDeleteTask: (task: Task) => boolean

  // tasks
  addTask: (values: TaskFormValues) => Promise<void>
  updateTask: (taskId: string, values: TaskFormValues) => Promise<void>
  changeTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>
  deleteTask: (taskId: string) => Promise<void>
  // drag and drop: startMove when the drag begins, moveTask while dragging,
  // finishMove on drop (saves the new position), cancelMove to undo.
  startMove: (taskId: string) => void
  moveTask: (activeId: string, overId: string) => void
  finishMove: (activeId: string, overId: string | null) => void
  cancelMove: () => void

  // projects
  addProject: (values: ProjectFormValues) => Promise<Project>
  updateProject: (projectId: string, values: ProjectFormValues) => Promise<void>
  deleteProject: (projectId: string) => Promise<void>
  addMember: (projectId: string, userId: string) => Promise<void>
  removeMember: (projectId: string, userId: string) => Promise<void>

  // users (admin)
  addUser: (values: UserFormValues) => Promise<void>
  updateUser: (userId: string, values: UserFormValues) => Promise<void>
  changeUserRole: (userId: string, role: Role) => Promise<void>
  toggleUserActive: (userId: string) => Promise<void>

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

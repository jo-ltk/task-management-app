import { useEffect, useState, type ReactNode } from 'react'
import { arrayMove } from '@dnd-kit/sortable'
import { mockNotifications } from '@/data/mock-notifications'
import { mockProjects } from '@/data/mock-projects'
import { mockTasks } from '@/data/mock-tasks'
import { mockUsers } from '@/data/mock-users'
import { newId, today } from '@/lib/format'
import { statuses } from '@/lib/task-options'
import type { Task, TaskStatus } from '@/types/task'
import type { Role } from '@/types/user'
import { AppContext, type AppContextValue } from './app-context'

const SESSION_KEY = 'taskflow-session'

function readSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

function writeSession(userId: string | null, remember: boolean) {
  try {
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    if (userId) {
      const storage = remember ? localStorage : sessionStorage
      storage.setItem(SESSION_KEY, userId)
    }
  } catch {
    // Storage can be unavailable (private mode); the session just won't persist.
  }
}

function isStatus(value: string): value is TaskStatus {
  return (statuses as string[]).includes(value)
}

function AppProvider({ children }: { children: ReactNode }) {
  const [currentUserId, setCurrentUserId] = useState(readSession)
  const [users, setUsers] = useState(mockUsers)
  const [projects, setProjects] = useState(mockProjects)
  const [tasks, setTasks] = useState(mockTasks)
  const [notifications, setNotifications] = useState(mockNotifications)
  const [selectedProjectId, setSelectedProjectId] = useState(mockProjects[0].id)
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  // Placeholder for a real "fetching data" flag. Replace with API loading state.
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500)
    return () => clearTimeout(timer)
  }, [])

  const currentUser = users.find((user) => user.id === currentUserId) ?? null

  const notify = (message: string) => {
    setNotifications((current) => [
      { id: newId('n'), message, createdAt: new Date().toISOString(), read: false },
      ...current,
    ])
  }

  const value: AppContextValue = {
    currentUser,
    login: (email, remember) => {
      const user = users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase())
      if (!user) return 'Invalid email or password.'
      if (!user.isActive) return 'This account has been deactivated.'
      writeSession(user.id, remember)
      setCurrentUserId(user.id)
      return null
    },
    logout: () => {
      writeSession(null, false)
      setCurrentUserId(null)
    },
    switchRole: (role: Role) => {
      setUsers((current) => current.map((user) => (user.id === currentUserId ? { ...user, role } : user)))
    },

    users,
    projects,
    tasks,
    notifications,
    isLoading,

    selectedProjectId,
    selectProject: setSelectedProjectId,
    search,
    setSearch,

    addTask: (values) => {
      setTasks((current) => [...current, { ...values, id: newId('t'), createdAt: today() }])
      notify(`Task "${values.title}" was created`)
    },
    updateTask: (taskId, values) => {
      setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, ...values } : task)))
    },
    deleteTask: (taskId) => {
      setTasks((current) => current.filter((task) => task.id !== taskId))
    },
    moveTask: (activeId, overId) => {
      // overId is either a column (a status) or another task. The flat array order
      // decides the order inside a column, so arrayMove handles reordering too.
      setTasks((current) => {
        const activeIndex = current.findIndex((task) => task.id === activeId)
        if (activeIndex === -1) return current
        const active = current[activeIndex]

        if (isStatus(overId)) {
          if (active.status === overId) return current
          const lastInColumn = current.findLastIndex((task) => task.id !== activeId && task.status === overId)
          const moved = current.map((task) => (task.id === activeId ? { ...task, status: overId } : task))
          return lastInColumn === -1
            ? arrayMove(moved, activeIndex, moved.length - 1)
            : arrayMove(moved, activeIndex, lastInColumn < activeIndex ? lastInColumn + 1 : lastInColumn)
        }

        const overIndex = current.findIndex((task) => task.id === overId)
        if (overIndex === -1 || overIndex === activeIndex) return current
        const moved: Task[] = current.map((task) =>
          task.id === activeId ? { ...task, status: current[overIndex].status } : task,
        )
        return arrayMove(moved, activeIndex, overIndex)
      })
    },

    addProject: (values) => {
      const project = {
        ...values,
        id: newId('p'),
        memberIds: currentUserId ? [currentUserId] : [],
        createdAt: today(),
      }
      setProjects((current) => [...current, project])
      setSelectedProjectId(project.id)
      notify(`Project "${project.name}" was created`)
      return project
    },
    updateProject: (projectId, values) => {
      setProjects((current) => current.map((project) => (project.id === projectId ? { ...project, ...values } : project)))
    },
    deleteProject: (projectId) => {
      const remaining = projects.filter((project) => project.id !== projectId)
      setProjects(remaining)
      setTasks((current) => current.filter((task) => task.projectId !== projectId))
      if (selectedProjectId === projectId && remaining.length > 0) {
        setSelectedProjectId(remaining[0].id)
      }
    },
    addMember: (projectId, userId) => {
      setProjects((current) =>
        current.map((project) =>
          project.id === projectId && !project.memberIds.includes(userId)
            ? { ...project, memberIds: [...project.memberIds, userId] }
            : project,
        ),
      )
      const user = users.find((item) => item.id === userId)
      const project = projects.find((item) => item.id === projectId)
      if (user && project) notify(`${user.name} joined ${project.name}`)
    },
    removeMember: (projectId, userId) => {
      setProjects((current) =>
        current.map((project) =>
          project.id === projectId
            ? { ...project, memberIds: project.memberIds.filter((id) => id !== userId) }
            : project,
        ),
      )
      // A removed member can no longer own tasks in that project.
      setTasks((current) =>
        current.map((task) =>
          task.projectId === projectId && task.assigneeId === userId ? { ...task, assigneeId: null } : task,
        ),
      )
    },

    addUser: (values) => {
      setUsers((current) => [...current, { ...values, id: newId('u'), isActive: true, createdAt: today() }])
    },
    updateUser: (userId, values) => {
      setUsers((current) => current.map((user) => (user.id === userId ? { ...user, ...values } : user)))
    },
    toggleUserActive: (userId) => {
      setUsers((current) => current.map((user) => (user.id === userId ? { ...user, isActive: !user.isActive } : user)))
    },

    markNotificationRead: (notificationId) => {
      setNotifications((current) =>
        current.map((item) => (item.id === notificationId ? { ...item, read: true } : item)),
      )
    },
    markAllNotificationsRead: () => {
      setNotifications((current) => current.map((item) => ({ ...item, read: true })))
    },
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export default AppProvider

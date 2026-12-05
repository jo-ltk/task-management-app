import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { arrayMove } from '@dnd-kit/sortable'
import { io } from 'socket.io-client'
import { toast } from 'sonner'
import * as authApi from '@/api/auth'
import { errorMessage, getToken, setToken, setUnauthorizedHandler, socketUrl } from '@/api/client'
import * as projectsApi from '@/api/projects'
import * as tasksApi from '@/api/tasks'
import * as usersApi from '@/api/users'
import { newId } from '@/lib/format'
import { statusLabels, statuses } from '@/lib/task-options'
import type { Notification } from '@/types/notification'
import type { Project, ProjectMember } from '@/types/project'
import type { Task, TaskPosition, TaskStatus } from '@/types/task'
import type { User } from '@/types/user'
import { AppContext, type AppContextValue } from './app-context'

// --- helpers for the task list ---
// The order of the flat task array decides the order inside each board column,
// so the list is always kept sorted by position (Array.sort is stable).

function isStatus(value: string): value is TaskStatus {
  return (statuses as string[]).includes(value)
}

function sortTasks(list: Task[]) {
  return [...list].sort((a, b) => a.position - b.position)
}

function upsertTask(list: Task[], task: Task) {
  const exists = list.some((item) => item.id === task.id)
  return sortTasks(exists ? list.map((item) => (item.id === task.id ? task : item)) : [...list, task])
}

function applyPositions(list: Task[], positions: TaskPosition[]) {
  const byId = new Map(positions.map((item) => [item.id, item]))
  return sortTasks(
    list.map((task) => {
      const change = byId.get(task.id)
      return change ? { ...task, status: change.status, position: change.position } : task
    }),
  )
}

// Rewrites positions of one project's tasks to match the current array order.
function renumberProject(list: Task[], projectId: string) {
  const counters: Record<string, number> = {}
  return list.map((task) => {
    if (task.projectId !== projectId) return task
    const position = counters[task.status] ?? 0
    counters[task.status] = position + 1
    return task.position === position ? task : { ...task, position }
  })
}

function columnPosition(list: Task[], task: Task) {
  return list
    .filter((item) => item.projectId === task.projectId && item.status === task.status)
    .findIndex((item) => item.id === task.id)
}

// overId is either a column (a status) or another task.
function reorder(current: Task[], activeId: string, overId: string): Task[] {
  const activeIndex = current.findIndex((task) => task.id === activeId)
  if (activeIndex === -1) return current
  const active = current[activeIndex]

  if (isStatus(overId)) {
    if (active.status === overId) return current
    const lastInColumn = current.findLastIndex(
      (task) => task.id !== activeId && task.projectId === active.projectId && task.status === overId,
    )
    const moved = current.map((task) => (task.id === activeId ? { ...task, status: overId } : task))
    return lastInColumn === -1
      ? arrayMove(moved, activeIndex, moved.length - 1)
      : arrayMove(moved, activeIndex, lastInColumn < activeIndex ? lastInColumn + 1 : lastInColumn)
  }

  const overIndex = current.findIndex((task) => task.id === overId)
  if (overIndex === -1 || overIndex === activeIndex) return current
  const moved = current.map((task) => (task.id === activeId ? { ...task, status: current[overIndex].status } : task))
  return arrayMove(moved, activeIndex, overIndex)
}

function memberToUser(member: ProjectMember): User {
  return {
    id: member.id,
    name: member.name,
    email: member.email,
    role: member.role,
    isActive: member.isActive,
    createdAt: member.joinedAt,
  }
}

function addUserIfMissing(list: User[], user: User) {
  return list.some((item) => item.id === user.id) ? list : [...list, user]
}

// Normal users cannot list all users, so their user list is built from the
// members of the projects they belong to.
async function loadUsersFromMembers(projects: Project[], self: User) {
  const memberLists = await Promise.all(projects.map((project) => projectsApi.listMembers(project.id)))
  let list: User[] = [self]
  for (const member of memberLists.flat()) list = addUserIfMissing(list, memberToUser(member))
  return list
}

interface DragState {
  tasks: Task[]
  status: TaskStatus
  position: number
}

function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isCheckingSession, setIsCheckingSession] = useState(() => getToken() !== null)
  const [users, setUsers] = useState<User[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [actionError, setActionError] = useState<string | null>(null)
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [search, setSearch] = useState('')

  // Latest values for socket handlers and drag and drop, which run outside render.
  const latest = useRef({ tasks, projects, currentUser })
  useEffect(() => {
    latest.current = { tasks, projects, currentUser }
  })
  const dragState = useRef<DragState | null>(null)
  // Tasks changed by this user in the last few seconds; used to skip
  // notifications about their own actions.
  const ownChanges = useRef(new Set<string>())

  const markOwn = (taskId: string) => {
    ownChanges.current.add(taskId)
    setTimeout(() => ownChanges.current.delete(taskId), 3000)
  }

  const notify = useCallback((message: string) => {
    toast(message)
    setNotifications((current) =>
      [{ id: newId('n'), message, createdAt: new Date().toISOString(), read: false }, ...current].slice(0, 50),
    )
  }, [])

  const clearSession = useCallback(() => {
    setToken(null)
    setCurrentUser(null)
    setUsers([])
    setProjects([])
    setTasks([])
    setNotifications([])
    setActionError(null)
    setSelectedProjectId('')
    setSearch('')
    setIsLoading(true)
  }, [])

  // Any 401 from the API (expired token, logged out elsewhere, deactivated) ends the session.
  useEffect(() => {
    setUnauthorizedHandler(clearSession)
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  // Restore the session from a stored token.
  useEffect(() => {
    if (!getToken()) return
    authApi
      .getMe()
      .then(setCurrentUser)
      .catch(() => setToken(null))
      .finally(() => setIsCheckingSession(false))
  }, [])

  const userId = currentUser?.id
  const role = currentUser?.role

  // Load data after login (and again if the role changes).
  useEffect(() => {
    const self = latest.current.currentUser
    if (!userId || !self) return
    let cancelled = false

    async function load(user: User) {
      setIsLoading(true)
      try {
        const [projectList, taskList] = await Promise.all([projectsApi.listProjects(), tasksApi.listTasks()])
        const userList = user.role === 'admin' ? await usersApi.listUsers() : await loadUsersFromMembers(projectList, user)
        if (cancelled) return
        setProjects(projectList)
        setTasks(sortTasks(taskList))
        setUsers(userList)
      } catch (error) {
        if (!cancelled) setActionError(errorMessage(error))
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load(self)
    return () => {
      cancelled = true
    }
  }, [userId, role])

  // Live updates over Socket.IO.
  useEffect(() => {
    const token = getToken()
    if (!userId || !token) return

    const options = { auth: { token } }
    const socket = socketUrl ? io(socketUrl, options) : io(options)

    socket.on('connect_error', (error) => {
      if (error.message === 'Unauthorized') clearSession()
    })
    // The server closes the socket on logout, deactivation or a role change.
    // Checking the session lets the API's 401 handler sign the user out if needed.
    socket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect') {
        authApi
          .getMe()
          .then((user) => {
            setCurrentUser(user)
            socket.connect()
          })
          .catch(() => undefined)
      }
    })

    const isOwn = (task: Task) =>
      ownChanges.current.has(task.id) || (task.createdById === userId && task.createdAt === task.updatedAt)
    const projectName = (projectId: string) =>
      latest.current.projects.find((project) => project.id === projectId)?.name ?? 'a project'

    socket.on('task:created', ({ task }: { task: Task }) => {
      setTasks((current) => upsertTask(current, task))
      if (task.createdById !== userId) notify(`New task "${task.title}" in ${projectName(task.projectId)}`)
    })
    socket.on('task:updated', ({ task }: { task: Task }) => {
      setTasks((current) => upsertTask(current, task))
    })
    socket.on('task:assigned', ({ task, previousAssigneeId }: { task: Task; previousAssigneeId: string | null }) => {
      setTasks((current) => upsertTask(current, task))
      if (task.assigneeId === userId && previousAssigneeId !== userId && !isOwn(task)) {
        notify(`You were assigned to "${task.title}"`)
      }
    })
    socket.on('task:status_changed', ({ task }: { task: Task }) => {
      setTasks((current) => upsertTask(current, task))
    })
    socket.on('task:deleted', ({ taskId }: { taskId: string }) => {
      setTasks((current) => current.filter((task) => task.id !== taskId))
    })
    socket.on('task:reordered', ({ tasks: positions }: { tasks: TaskPosition[] }) => {
      setTasks((current) => applyPositions(current, positions))
    })

    socket.on('project:member_added', ({ projectId, member }: { projectId: string; member: ProjectMember }) => {
      if (member.id === userId) {
        // Added to a new project: load it and its tasks.
        void Promise.all([projectsApi.getProject(projectId), tasksApi.listTasks(projectId), projectsApi.listMembers(projectId)])
          .then(([project, projectTasks, members]) => {
            setProjects((current) => [...current.filter((item) => item.id !== project.id), project])
            setTasks((current) => sortTasks([...current.filter((task) => task.projectId !== projectId), ...projectTasks]))
            setUsers((current) => members.reduce((list, item) => addUserIfMissing(list, memberToUser(item)), current))
            notify(`You were added to ${project.name}`)
          })
          .catch(() => undefined)
        return
      }
      setProjects((current) =>
        current.map((project) =>
          project.id === projectId && !project.memberIds.includes(member.id)
            ? { ...project, memberIds: [...project.memberIds, member.id] }
            : project,
        ),
      )
      setUsers((current) => addUserIfMissing(current, memberToUser(member)))
    })

    socket.on('project:member_removed', ({ projectId, userId: removedId }: { projectId: string; userId: string }) => {
      if (removedId === userId && latest.current.currentUser?.role !== 'admin') {
        notify(`You were removed from ${projectName(projectId)}`)
        setProjects((current) => current.filter((project) => project.id !== projectId))
        setTasks((current) => current.filter((task) => task.projectId !== projectId))
        return
      }
      setProjects((current) =>
        current.map((project) =>
          project.id === projectId
            ? { ...project, memberIds: project.memberIds.filter((id) => id !== removedId) }
            : project,
        ),
      )
    })

    return () => {
      socket.disconnect()
    }
  }, [userId, role, clearSession, notify])

  // Runs an action whose error is shown in the page banner.
  const run = async (action: () => Promise<void>) => {
    try {
      setActionError(null)
      await action()
    } catch (error) {
      const message = errorMessage(error)
      setActionError(message)
      toast.error(message)
    }
  }

  const replaceUser = (user: User) => {
    setUsers((current) => current.map((item) => (item.id === user.id ? user : item)))
    if (user.id === currentUser?.id) setCurrentUser(user)
  }

  const reloadProjectTasks = async (projectId: string) => {
    const fresh = await tasksApi.listTasks(projectId)
    setTasks((current) => sortTasks([...current.filter((task) => task.projectId !== projectId), ...fresh]))
  }

  const isAdmin = currentUser?.role === 'admin'
  // The selected project falls back to the first one (e.g. after it was deleted).
  const effectiveProjectId = projects.some((project) => project.id === selectedProjectId)
    ? selectedProjectId
    : (projects[0]?.id ?? '')

  const value: AppContextValue = {
    currentUser,
    isCheckingSession,
    login: async (email, password, remember) => {
      const { token, user } = await authApi.login(email.trim(), password)
      setToken(token, remember)
      setCurrentUser(user)
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`)
    },
    logout: async () => {
      try {
        await authApi.logout()
      } catch {
        // The session is cleared locally either way.
      }
      clearSession()
      toast('Signed out')
    },
    updateProfile: async (values) => {
      if (!currentUser) return
      const changes: { name?: string; email?: string } = {}
      if (values.name !== currentUser.name) changes.name = values.name
      if (values.email.toLowerCase() !== currentUser.email) changes.email = values.email
      if (Object.keys(changes).length === 0) return
      replaceUser(await authApi.updateMe(changes))
      toast.success('Profile updated')
    },

    users,
    projects,
    tasks,
    notifications,
    isLoading,
    actionError,
    clearActionError: () => setActionError(null),

    selectedProjectId: effectiveProjectId,
    selectProject: setSelectedProjectId,
    search,
    setSearch,

    isAdmin,
    canEditTask: (task) => isAdmin || task.createdById === currentUser?.id || task.assigneeId === currentUser?.id,
    canDeleteTask: (task) => isAdmin || task.createdById === currentUser?.id,

    addTask: async (values) => {
      const task = await tasksApi.createTask(values)
      markOwn(task.id)
      setTasks((current) => upsertTask(current, task))
      toast.success('Task created', { description: task.title })
    },
    updateTask: async (taskId, values) => {
      const task = tasks.find((item) => item.id === taskId)
      if (!task) return
      const changes: Partial<typeof values> = {}
      if (values.title !== task.title) changes.title = values.title
      if (values.description !== task.description) changes.description = values.description
      if (values.status !== task.status) changes.status = values.status
      if (values.priority !== task.priority) changes.priority = values.priority
      if (values.assigneeId !== task.assigneeId) changes.assigneeId = values.assigneeId
      if (values.dueDate !== task.dueDate) changes.dueDate = values.dueDate
      if (Object.keys(changes).length === 0) return
      markOwn(taskId)
      const updated = await tasksApi.updateTask(taskId, changes)
      setTasks((current) => upsertTask(current, updated))
      toast.success('Task updated', { description: updated.title })
    },
    changeTaskStatus: (taskId, status) =>
      run(async () => {
        markOwn(taskId)
        const updated = await tasksApi.changeStatus(taskId, status)
        setTasks((current) => upsertTask(current, updated))
        toast.success(`Moved to ${statusLabels[updated.status]}`, { description: updated.title })
      }),
    deleteTask: (taskId) =>
      run(async () => {
        const title = tasks.find((task) => task.id === taskId)?.title
        await tasksApi.deleteTask(taskId)
        setTasks((current) => current.filter((task) => task.id !== taskId))
        toast.success('Task deleted', { description: title })
      }),

    startMove: (taskId) => {
      const list = latest.current.tasks
      const task = list.find((item) => item.id === taskId)
      dragState.current = task ? { tasks: list, status: task.status, position: columnPosition(list, task) } : null
    },
    moveTask: (activeId, overId) => {
      setTasks((current) => reorder(current, activeId, overId))
    },
    finishMove: (activeId, overId) => {
      const start = dragState.current
      dragState.current = null

      let next = latest.current.tasks
      if (overId && overId !== activeId) next = reorder(next, activeId, overId)
      const task = next.find((item) => item.id === activeId)
      if (!task) return

      next = renumberProject(next, task.projectId)
      setTasks(next)

      const position = columnPosition(next, task)
      if (start && start.status === task.status && start.position === position) return

      markOwn(activeId)
      tasksApi
        .moveTask(activeId, task.status, position)
        .then(({ task: saved, positions }) => {
          setTasks((current) => applyPositions(upsertTask(current, saved), positions))
          if (!start || start.status !== saved.status) {
            toast.success(`Moved to ${statusLabels[saved.status]}`, { description: saved.title })
          }
        })
        .catch((error: unknown) => {
          setActionError(errorMessage(error))
          toast.error(errorMessage(error))
          void reloadProjectTasks(task.projectId).catch(() => undefined)
        })
    },
    cancelMove: () => {
      if (dragState.current) setTasks(dragState.current.tasks)
      dragState.current = null
    },

    addProject: async (values) => {
      const project = await projectsApi.createProject(values)
      setProjects((current) => [...current, project])
      setSelectedProjectId(project.id)
      toast.success('Project created', { description: project.name })
      return project
    },
    updateProject: async (projectId, values) => {
      const project = await projectsApi.updateProject(projectId, values)
      setProjects((current) => current.map((item) => (item.id === projectId ? project : item)))
      toast.success('Project updated', { description: project.name })
    },
    deleteProject: (projectId) =>
      run(async () => {
        const name = projects.find((project) => project.id === projectId)?.name
        await projectsApi.deleteProject(projectId)
        toast.success('Project deleted', { description: name })
        setProjects((current) => current.filter((project) => project.id !== projectId))
        setTasks((current) => current.filter((task) => task.projectId !== projectId))
      }),
    addMember: (projectId, memberId) =>
      run(async () => {
        const member = await projectsApi.addMember(projectId, memberId)
        setProjects((current) =>
          current.map((project) =>
            project.id === projectId && !project.memberIds.includes(member.id)
              ? { ...project, memberIds: [...project.memberIds, member.id] }
              : project,
          ),
        )
        setUsers((current) => addUserIfMissing(current, memberToUser(member)))
        toast.success(`${member.name} added to the project`)
      }),
    removeMember: (projectId, memberId) =>
      run(async () => {
        await projectsApi.removeMember(projectId, memberId)
        const removedName = users.find((item) => item.id === memberId)?.name ?? 'Member'
        toast.success(`${removedName} removed from the project`)
        setProjects((current) =>
          current.map((project) =>
            project.id === projectId
              ? { ...project, memberIds: project.memberIds.filter((id) => id !== memberId) }
              : project,
          ),
        )
        // The API unassigns the removed member's tasks in this project.
        setTasks((current) =>
          current.map((task) =>
            task.projectId === projectId && task.assigneeId === memberId ? { ...task, assigneeId: null } : task,
          ),
        )
      }),

    addUser: async (values) => {
      const user = await usersApi.createUser(values)
      setUsers((current) => [...current, user])
      toast.success('User added', { description: user.name })
    },
    updateUser: async (targetId, values) => {
      const user = users.find((item) => item.id === targetId)
      if (!user) return
      const changes: { name?: string; email?: string; password?: string } = {}
      if (values.name !== user.name) changes.name = values.name
      if (values.email.toLowerCase() !== user.email) changes.email = values.email
      if (values.password) changes.password = values.password
      if (Object.keys(changes).length > 0) replaceUser(await usersApi.updateUser(targetId, changes))
      if (values.role !== user.role) replaceUser(await usersApi.changeRole(targetId, values.role))
      toast.success('User updated', { description: values.name })
    },
    changeUserRole: (targetId, nextRole) =>
      run(async () => {
        const updated = await usersApi.changeRole(targetId, nextRole)
        replaceUser(updated)
        toast.success(`${updated.name} is now ${nextRole === 'admin' ? 'an admin' : 'a user'}`)
      }),
    toggleUserActive: (targetId) =>
      run(async () => {
        const user = users.find((item) => item.id === targetId)
        if (!user) return
        const updated = await usersApi.changeStatus(targetId, !user.isActive)
        replaceUser(updated)
        toast.success(`${updated.name} ${updated.isActive ? 'activated' : 'deactivated'}`)
      }),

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

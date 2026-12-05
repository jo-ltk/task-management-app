import { arrayMove } from '@dnd-kit/sortable'
import { statuses } from '@/lib/task-options'
import type { Task, TaskPosition, TaskStatus } from '@/types/task'

// The task list is always kept sorted by position, so its order is also
// the order of the cards inside each board column.

function isStatus(value: string): value is TaskStatus {
  return (statuses as string[]).includes(value)
}

export function sortTasks(list: Task[]) {
  return [...list].sort((a, b) => a.position - b.position)
}

export function upsertTask(list: Task[], task: Task) {
  const exists = list.some((item) => item.id === task.id)
  return sortTasks(exists ? list.map((item) => (item.id === task.id ? task : item)) : [...list, task])
}

export function replaceProjectTasks(list: Task[], projectId: string, projectTasks: Task[]) {
  return sortTasks([...list.filter((task) => task.projectId !== projectId), ...projectTasks])
}

export function applyPositions(list: Task[], positions: TaskPosition[]) {
  const byId = new Map(positions.map((item) => [item.id, item]))
  return sortTasks(
    list.map((task) => {
      const change = byId.get(task.id)
      return change ? { ...task, status: change.status, position: change.position } : task
    }),
  )
}

// Sets the positions of one project's tasks to match their order in the list.
export function renumberProject(list: Task[], projectId: string) {
  const counters: Record<string, number> = {}
  return list.map((task) => {
    if (task.projectId !== projectId) return task
    const position = counters[task.status] ?? 0
    counters[task.status] = position + 1
    return task.position === position ? task : { ...task, position }
  })
}

export function columnPosition(list: Task[], task: Task) {
  return list
    .filter((item) => item.projectId === task.projectId && item.status === task.status)
    .findIndex((item) => item.id === task.id)
}

// overId is either a column (a status) or another task.
export function reorder(list: Task[], activeId: string, overId: string): Task[] {
  const activeIndex = list.findIndex((task) => task.id === activeId)
  if (activeIndex === -1) return list
  const active = list[activeIndex]

  if (isStatus(overId)) {
    if (active.status === overId) return list
    const lastInColumn = list.findLastIndex(
      (task) => task.id !== activeId && task.projectId === active.projectId && task.status === overId,
    )
    const moved = list.map((task) => (task.id === activeId ? { ...task, status: overId } : task))
    if (lastInColumn === -1) return arrayMove(moved, activeIndex, moved.length - 1)
    return arrayMove(moved, activeIndex, lastInColumn < activeIndex ? lastInColumn + 1 : lastInColumn)
  }

  const overIndex = list.findIndex((task) => task.id === overId)
  if (overIndex === -1 || overIndex === activeIndex) return list
  const moved = list.map((task) => (task.id === activeId ? { ...task, status: list[overIndex].status } : task))
  return arrayMove(moved, activeIndex, overIndex)
}

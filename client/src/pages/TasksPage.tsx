import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderKanban, ListTodo, Plus, SearchX, X } from 'lucide-react'
import EmptyState from '@/components/shared/EmptyState'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import KanbanBoard from '@/components/tasks/KanbanBoard'
import TaskDetailsDialog from '@/components/tasks/TaskDetailsDialog'
import TaskFiltersBar from '@/components/tasks/TaskFiltersBar'
import TaskFormDialog from '@/components/tasks/TaskFormDialog'
import TaskListTable from '@/components/tasks/TaskListTable'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useApp } from '@/context/app-context'
import { emptyFilters, filterTasks, type TaskFilters } from '@/lib/task-filters'
import type { Task } from '@/types/task'

type View = 'board' | 'list'

function TasksPage() {
  const { projects, users, tasks, selectedProjectId, search, setSearch, isLoading, deleteTask } = useApp()

  const [view, setView] = useState<View>('board')
  const [filters, setFilters] = useState<TaskFilters>(emptyFilters)
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>()
  const [detailsTask, setDetailsTask] = useState<Task | null>(null)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)

  const project = projects.find((item) => item.id === selectedProjectId)

  if (!project) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="No project selected"
        description="Create a project first, then add tasks to it."
        action={
          <Button asChild>
            <Link to="/projects">Go to projects</Link>
          </Button>
        }
      />
    )
  }

  const members = users.filter((user) => project.memberIds.includes(user.id))
  const projectTasks = tasks.filter((task) => task.projectId === project.id)
  // The list view applies the status filter; the board shows every status as a column.
  const visibleTasks = filterTasks(
    projectTasks,
    search,
    view === 'board' ? { ...filters, status: 'all' } : filters,
  )

  const openCreate = () => {
    setEditingTask(undefined)
    setFormOpen(true)
  }

  const openEdit = (task: Task) => {
    setDetailsTask(null)
    setEditingTask(task)
    setFormOpen(true)
  }

  const handlers = { onOpen: setDetailsTask, onEdit: openEdit, onDelete: setTaskToDelete }

  const clearAll = () => {
    setFilters(emptyFilters)
    setSearch('')
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((column) => (
            <Skeleton key={column} className="h-72 w-full" />
          ))}
        </div>
      )
    }

    if (projectTasks.length === 0) {
      return (
        <EmptyState
          icon={ListTodo}
          title="No tasks yet"
          description="This project has no tasks. Create the first one to get started."
          action={
            <Button onClick={openCreate}>
              <Plus /> New task
            </Button>
          }
        />
      )
    }

    if (visibleTasks.length === 0) {
      return (
        <EmptyState
          icon={SearchX}
          title="No matching tasks"
          description="Try a different search or clear the filters."
          action={
            <Button variant="outline" onClick={clearAll}>
              Clear search and filters
            </Button>
          }
        />
      )
    }

    return view === 'board' ? (
      <KanbanBoard tasks={visibleTasks} {...handlers} />
    ) : (
      <TaskListTable tasks={visibleTasks} {...handlers} />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-3xl tracking-tight md:text-4xl">Tasks</h2>
          <p className="text-sm text-muted-foreground">{project.name}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus /> New task
        </Button>
      </div>

      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={view} onValueChange={(value) => setView(value as View)}>
          <TabsList>
            <TabsTrigger value="board">Board</TabsTrigger>
            <TabsTrigger value="list">List</TabsTrigger>
          </TabsList>
        </Tabs>
        <TaskFiltersBar filters={filters} onChange={setFilters} members={members} showStatus={view === 'list'} />
      </div>

      {search && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          Showing results for "{search}"
          <Button variant="ghost" size="xs" onClick={() => setSearch('')}>
            <X /> Clear
          </Button>
        </p>
      )}

      {renderContent()}

      <TaskFormDialog open={formOpen} onOpenChange={setFormOpen} task={editingTask} />
      <TaskDetailsDialog task={detailsTask} onClose={() => setDetailsTask(null)} onEdit={openEdit} onDelete={setTaskToDelete} />
      <ConfirmDialog
        open={taskToDelete !== null}
        onOpenChange={(open) => !open && setTaskToDelete(null)}
        title="Delete task?"
        description={`"${taskToDelete?.title}" will be permanently removed.`}
        confirmLabel="Delete task"
        onConfirm={() => {
          if (taskToDelete) deleteTask(taskToDelete.id)
          setTaskToDelete(null)
          setDetailsTask(null)
        }}
      />
    </div>
  )
}

export default TasksPage

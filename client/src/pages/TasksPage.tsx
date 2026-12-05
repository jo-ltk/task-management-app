import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderKanban, ListTodo, Plus, SearchX, X } from 'lucide-react'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import EmptyState from '@/components/shared/EmptyState'
import PageHeader from '@/components/shared/PageHeader'
import KanbanBoard from '@/components/tasks/KanbanBoard'
import TaskDetailsDialog from '@/components/tasks/TaskDetailsDialog'
import TaskFiltersBar from '@/components/tasks/TaskFiltersBar'
import TaskFormDialog from '@/components/tasks/TaskFormDialog'
import TaskListTable from '@/components/tasks/TaskListTable'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useApp } from '@/context/app-context'
import { emptyFilters, filterTasks, type TaskFilters } from '@/lib/task-filters'
import type { Task } from '@/types/task'

type View = 'board' | 'list'

function TasksPage() {
  const { projects, users, tasks, selectedProjectId, search, setSearch, deleteTask } = useApp()

  const [view, setView] = useState<View>('board')
  const [filters, setFilters] = useState<TaskFilters>(emptyFilters)
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>()
  const [detailsId, setDetailsId] = useState<string | null>(null)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const project = projects.find((item) => item.id === selectedProjectId)
  // Read from the list so the dialog shows live changes and closes if the task is deleted.
  const detailsTask = tasks.find((task) => task.id === detailsId) ?? null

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
  // The board shows every status as a column, so only the list uses the status filter.
  const visibleTasks = filterTasks(projectTasks, search, view === 'board' ? { ...filters, status: 'all' } : filters)

  const openCreate = () => {
    setEditingTask(undefined)
    setFormOpen(true)
  }

  const openEdit = (task: Task) => {
    setDetailsId(null)
    setEditingTask(task)
    setFormOpen(true)
  }

  const askDelete = (task: Task) => {
    setTaskToDelete(task)
    setDeleteOpen(true)
  }

  const handlers = { onOpen: (task: Task) => setDetailsId(task.id), onEdit: openEdit, onDelete: askDelete }

  const clearAll = () => {
    setFilters(emptyFilters)
    setSearch('')
  }

  let content
  if (projectTasks.length === 0) {
    content = (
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
  } else if (visibleTasks.length === 0) {
    content = (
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
  } else if (view === 'board') {
    content = <KanbanBoard tasks={visibleTasks} {...handlers} />
  } else {
    content = <TaskListTable tasks={visibleTasks} {...handlers} />
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Tasks"
        description={project.name}
        action={
          <Button onClick={openCreate}>
            <Plus /> New task
          </Button>
        }
      />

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

      {content}

      <TaskFormDialog open={formOpen} onOpenChange={setFormOpen} task={editingTask} />
      <TaskDetailsDialog task={detailsTask} onClose={() => setDetailsId(null)} onEdit={openEdit} onDelete={askDelete} />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete task?"
        description={`"${taskToDelete?.title}" will be permanently removed.`}
        confirmLabel="Delete task"
        onConfirm={() => {
          if (taskToDelete) void deleteTask(taskToDelete.id)
          setDetailsId(null)
        }}
      />
    </div>
  )
}

export default TasksPage

import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { errorMessage } from '@/api/client'
import { useApp } from '@/context/app-context'
import { priorities, priorityLabels, statusLabels, statuses } from '@/lib/task-options'
import type { Task, TaskPriority, TaskStatus } from '@/types/task'

interface TaskFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task // when set, the dialog edits this task
}

function TaskFormDialog({ open, onOpenChange, task }: TaskFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{task ? 'Edit task' : 'Create task'}</DialogTitle>
          <DialogDescription>
            {task ? 'Update the task details.' : 'Add a new task to a project.'}
          </DialogDescription>
        </DialogHeader>
        <TaskForm task={task} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function TaskForm({ task, onDone }: { task?: Task; onDone: () => void }) {
  const { projects, users, selectedProjectId, addTask, updateTask } = useApp()

  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [projectId, setProjectId] = useState(task?.projectId ?? selectedProjectId)
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId ?? 'unassigned')
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'todo')
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [error, setError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  const project = projects.find((item) => item.id === projectId)
  const members = users.filter((user) => project?.memberIds.includes(user.id) && user.isActive)

  const handleProjectChange = (value: string) => {
    setProjectId(value)
    // The current assignee may not belong to the new project.
    const nextProject = projects.find((item) => item.id === value)
    if (assigneeId !== 'unassigned' && !nextProject?.memberIds.includes(assigneeId)) {
      setAssigneeId('unassigned')
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) {
      setError('Title is required.')
      return
    }

    const values = {
      title: title.trim(),
      description: description.trim(),
      projectId,
      assigneeId: assigneeId === 'unassigned' ? null : assigneeId,
      status,
      priority,
      dueDate: dueDate || null,
    }

    setSaving(true)
    setSaveError('')
    try {
      if (task) {
        await updateTask(task.id, values)
      } else {
        await addTask(values)
      }
      onDone()
    } catch (submitError) {
      setSaveError(errorMessage(submitError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      {saveError && <p className="rounded-md bg-destructive/10 p-2 text-sm text-destructive">{saveError}</p>}
      <div className="grid gap-2">
        <Label htmlFor="task-title">Title</Label>
        <Input
          id="task-title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            setError('')
          }}
          aria-invalid={Boolean(error)}
          placeholder="e.g. Design the settings page"
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="task-description">Description</Label>
        <Textarea
          id="task-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What needs to be done?"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="task-due-date">Due date</Label>
          <Input id="task-due-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label>Project</Label>
          {/* A task cannot be moved to another project once created. */}
          <Select value={projectId} onValueChange={handleProjectChange} disabled={Boolean(task)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {projects.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label>Assignee</Label>
          <Select value={assigneeId} onValueChange={setAssigneeId}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="unassigned">Unassigned</SelectItem>
              {members.map((member) => (
                <SelectItem key={member.id} value={member.id}>
                  {member.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label>Status</Label>
          <Select value={status} onValueChange={(value) => setStatus(value as TaskStatus)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statuses.map((item) => (
                <SelectItem key={item} value={item}>
                  {statusLabels[item]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label>Priority</Label>
          <Select value={priority} onValueChange={(value) => setPriority(value as TaskPriority)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {priorities.map((item) => (
                <SelectItem key={item} value={item}>
                  {priorityLabels[item]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving || !projectId}>
          {saving ? 'Saving...' : task ? 'Save changes' : 'Create task'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export default TaskFormDialog

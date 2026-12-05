import { useState, type FormEvent } from 'react'
import { errorMessage } from '@/api/client'
import { FormButtons, FormDialog } from '@/components/shared/FormDialog'
import FormField, { FormError } from '@/components/shared/FormField'
import OptionSelect from '@/components/shared/OptionSelect'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useApp } from '@/context/app-context'
import { priorityOptions, statusOptions } from '@/lib/task-options'
import type { Task, TaskPriority, TaskStatus } from '@/types/task'

interface TaskFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task // set when editing
}

function TaskFormDialog({ open, onOpenChange, task }: TaskFormDialogProps) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={task ? 'Edit task' : 'Create task'}
      description={task ? 'Update the task details.' : 'Add a new task to a project.'}
    >
      <TaskForm task={task} onDone={() => onOpenChange(false)} />
    </FormDialog>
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
  const [titleError, setTitleError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  const project = projects.find((item) => item.id === projectId)
  // Keep the current assignee in the list even if their account was deactivated.
  const members = users.filter(
    (user) => (user.isActive || user.id === task?.assigneeId) && project?.memberIds.includes(user.id),
  )
  const projectOptions = projects.map((item) => ({ value: item.id, label: item.name }))
  const assigneeOptions = [
    { value: 'unassigned', label: 'Unassigned' },
    ...members.map((member) => ({ value: member.id, label: member.name })),
  ]

  const handleProjectChange = (value: string) => {
    setProjectId(value)
    // The assignee may not be a member of the new project.
    const nextProject = projects.find((item) => item.id === value)
    if (!nextProject?.memberIds.includes(assigneeId)) setAssigneeId('unassigned')
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) {
      setTitleError('Title is required.')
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
      if (task) await updateTask(task.id, values)
      else await addTask(values)
      onDone()
    } catch (error) {
      setSaveError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <FormError message={saveError} />
      <FormField id="task-title" label="Title" error={titleError}>
        <Input
          id="task-title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            setTitleError('')
          }}
          aria-invalid={Boolean(titleError)}
          placeholder="e.g. Design the settings page"
        />
      </FormField>

      <FormField id="task-description" label="Description">
        <Textarea
          id="task-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What needs to be done?"
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="task-due-date" label="Due date">
          <Input id="task-due-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        </FormField>
        {/* A task cannot move to another project once created. */}
        <FormField label="Project">
          <OptionSelect value={projectId} onChange={handleProjectChange} options={projectOptions} className="w-full" disabled={Boolean(task)} />
        </FormField>
        <FormField label="Assignee">
          <OptionSelect value={assigneeId} onChange={setAssigneeId} options={assigneeOptions} className="w-full" />
        </FormField>
        <FormField label="Status">
          <OptionSelect value={status} onChange={(value) => setStatus(value as TaskStatus)} options={statusOptions} className="w-full" />
        </FormField>
        <FormField label="Priority">
          <OptionSelect value={priority} onChange={(value) => setPriority(value as TaskPriority)} options={priorityOptions} className="w-full" />
        </FormField>
      </div>

      <FormButtons onCancel={onDone} saving={saving} disabled={!projectId} submitLabel={task ? 'Save changes' : 'Create task'} />
    </form>
  )
}

export default TaskFormDialog

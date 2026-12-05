import { useState, type FormEvent } from 'react'
import { errorMessage } from '@/api/client'
import { FormButtons, FormDialog } from '@/components/shared/FormDialog'
import FormField from '@/components/shared/FormField'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useApp } from '@/context/app-context'
import type { Project } from '@/types/project'

interface ProjectFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: Project // set when editing
}

function ProjectFormDialog({ open, onOpenChange, project }: ProjectFormDialogProps) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={project ? 'Edit project' : 'Create project'}
      description={project ? 'Update the project information.' : 'You will be added as the first member.'}
    >
      <ProjectForm project={project} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function ProjectForm({ project, onDone }: { project?: Project; onDone: () => void }) {
  const { addProject, updateProject } = useApp()
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Project name is required.')
      return
    }

    const values = { name: name.trim(), description: description.trim() }
    setSaving(true)
    try {
      if (project) await updateProject(project.id, values)
      else await addProject(values)
      onDone()
    } catch (saveError) {
      setError(errorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <FormField id="project-name" label="Name" error={error}>
        <Input
          id="project-name"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setError('')
          }}
          aria-invalid={Boolean(error)}
          placeholder="e.g. Customer Portal"
        />
      </FormField>

      <FormField id="project-description" label="Description">
        <Textarea
          id="project-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What is this project about?"
        />
      </FormField>

      <FormButtons onCancel={onDone} saving={saving} submitLabel={project ? 'Save changes' : 'Create project'} />
    </form>
  )
}

export default ProjectFormDialog

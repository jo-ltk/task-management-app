import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FolderKanban, MoreHorizontal, Pencil, Plus, Trash2, Users } from 'lucide-react'
import ProjectFormDialog from '@/components/projects/ProjectFormDialog'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import EmptyState from '@/components/shared/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'
import type { Project } from '@/types/project'

function ProjectsPage() {
  const { isAdmin, projects, tasks, selectedProjectId, selectProject, deleteProject, isLoading } = useApp()
  const navigate = useNavigate()

  const [formOpen, setFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | undefined>()
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null)

  const openCreate = () => {
    setEditingProject(undefined)
    setFormOpen(true)
  }

  const openEdit = (project: Project) => {
    setEditingProject(project)
    setFormOpen(true)
  }

  const openProject = (project: Project) => {
    selectProject(project.id)
    navigate(`/projects/${project.id}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-3xl tracking-tight md:text-4xl">Projects</h2>
          <p className="text-sm text-muted-foreground">
            {isAdmin ? 'All projects in the workspace.' : 'Projects you are a member of.'}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openCreate}>
            <Plus /> New project
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-40 w-full" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description={
            isAdmin
              ? 'Create your first project to start organizing tasks.'
              : 'You are not a member of any project yet. Ask an admin to add you.'
          }
          action={
            isAdmin ? (
              <Button onClick={openCreate}>
                <Plus /> New project
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            const projectTasks = tasks.filter((task) => task.projectId === project.id)
            const completed = projectTasks.filter((task) => task.status === 'completed').length

            return (
              <Card key={project.id} className="border-border/70 shadow-[0_2px_8px_rgb(16_20_10/4%)] transition-shadow hover:shadow-[0_8px_24px_rgb(16_20_10/8%)]">
                <CardHeader>
                  <CardTitle className="flex items-start justify-between gap-2">
                    <button type="button" className="font-heading text-xl text-left hover:text-primary" onClick={() => openProject(project)}>
                      {project.name}
                    </button>
                    {isAdmin && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${project.name}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => openEdit(project)}>
                            <Pencil /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onSelect={() => setProjectToDelete(project)}>
                            <Trash2 /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </CardTitle>
                  <CardDescription>{project.description || 'No description.'}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  {project.id === selectedProjectId && <Badge>Selected</Badge>}
                  <Badge variant="secondary">
                    <Users /> {project.memberIds.length} members
                  </Badge>
                  <Badge variant="outline">
                    {completed}/{projectTasks.length} done
                  </Badge>
                  <span>Created {formatDate(project.createdAt)}</span>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <ProjectFormDialog open={formOpen} onOpenChange={setFormOpen} project={editingProject} />
      <ConfirmDialog
        open={projectToDelete !== null}
        onOpenChange={(open) => !open && setProjectToDelete(null)}
        title="Delete project?"
        description={`"${projectToDelete?.name}" and all of its tasks will be permanently removed.`}
        confirmLabel="Delete project"
        onConfirm={() => {
          if (projectToDelete) deleteProject(projectToDelete.id)
          setProjectToDelete(null)
        }}
      />
    </div>
  )
}

export default ProjectsPage

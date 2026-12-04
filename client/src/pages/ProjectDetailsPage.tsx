import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, FolderKanban, Pencil, Trash2, UserMinus, UserPlus } from 'lucide-react'
import ProjectOverview from '@/components/task-board/ProjectOverview'
import ProjectFormDialog from '@/components/projects/ProjectFormDialog'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import EmptyState from '@/components/shared/EmptyState'
import UserAvatar from '@/components/shared/UserAvatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'
import { roleLabels } from '@/lib/task-options'

function ProjectDetailsPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { isAdmin, projects, users, tasks, selectProject, deleteProject, addMember, removeMember } = useApp()

  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [memberToAdd, setMemberToAdd] = useState('')

  const project = projects.find((item) => item.id === projectId)

  if (!project) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="Project not found"
        description="This project does not exist or was deleted."
        action={
          <Button asChild>
            <Link to="/projects">Back to projects</Link>
          </Button>
        }
      />
    )
  }

  const members = users.filter((user) => project.memberIds.includes(user.id))
  const availableUsers = users.filter((user) => user.isActive && !project.memberIds.includes(user.id))
  const projectTasks = tasks.filter((task) => task.projectId === project.id)

  const handleAddMember = () => {
    if (!memberToAdd) return
    addMember(project.id, memberToAdd)
    setMemberToAdd('')
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/projects">
          <ArrowLeft /> Projects
        </Link>
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-3xl tracking-tight md:text-4xl">{project.name}</h2>
          <p className="text-sm text-muted-foreground">{project.description || 'No description.'}</p>
          <p className="mt-1 text-xs text-muted-foreground">Created {formatDate(project.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              selectProject(project.id)
              navigate('/tasks')
            }}
          >
            View tasks
          </Button>
          {isAdmin && (
            <>
              <Button variant="outline" onClick={() => setEditOpen(true)}>
                <Pencil /> Edit
              </Button>
              <Button variant="outline" onClick={() => setDeleteOpen(true)}>
                <Trash2 /> Delete
              </Button>
            </>
          )}
        </div>
      </div>

      <ProjectOverview tasks={projectTasks} />

      <Card className="border-border/70 shadow-[0_2px_8px_rgb(16_20_10/4%)]">
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>{members.length} people can be assigned tasks in this project.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <Select value={memberToAdd} onValueChange={setMemberToAdd}>
              <SelectTrigger className="w-full sm:w-64" aria-label="Select a user to add">
                <SelectValue placeholder={availableUsers.length ? 'Select a user' : 'Everyone is already a member'} />
              </SelectTrigger>
              <SelectContent>
                {availableUsers.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleAddMember} disabled={!memberToAdd}>
              <UserPlus /> Add member
            </Button>
          </div>
          )}

          {members.length === 0 ? (
            <p className="text-sm text-muted-foreground">This project has no members yet.</p>
          ) : (
            <ul className="divide-y rounded-lg border">
              {members.map((member) => (
                <li key={member.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar user={member} />
                    <div>
                      <p className="text-sm font-medium">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={member.role === 'admin' ? 'default' : 'secondary'}>{roleLabels[member.role]}</Badge>
                    {isAdmin && (
                      <Button variant="ghost" size="sm" onClick={() => removeMember(project.id, member.id)}>
                        <UserMinus /> Remove
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ProjectFormDialog open={editOpen} onOpenChange={setEditOpen} project={project} />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete project?"
        description={`"${project.name}" and all of its tasks will be permanently removed.`}
        confirmLabel="Delete project"
        onConfirm={async () => {
          await deleteProject(project.id)
          navigate('/projects')
        }}
      />
    </div>
  )
}

export default ProjectDetailsPage

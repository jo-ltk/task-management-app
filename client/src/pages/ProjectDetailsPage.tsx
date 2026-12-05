import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, FolderKanban, Pencil, Trash2, UserMinus, UserPlus } from 'lucide-react'
import ProjectOverview from '@/components/task-board/ProjectOverview'
import ProjectFormDialog from '@/components/projects/ProjectFormDialog'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import { RoleBadge } from '@/components/shared/badges'
import EmptyState from '@/components/shared/EmptyState'
import OptionSelect from '@/components/shared/OptionSelect'
import PageHeader from '@/components/shared/PageHeader'
import UserAvatar from '@/components/shared/UserAvatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'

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

      <PageHeader
        title={project.name}
        description={project.description || 'No description.'}
        action={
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
        }
      >
        <p className="mt-1 text-xs text-muted-foreground">Created {formatDate(project.createdAt)}</p>
      </PageHeader>

      <ProjectOverview tasks={projectTasks} />

      <Card className="border-border/70 shadow-[0_2px_8px_rgb(16_20_10/4%)]">
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>{members.length} people can be assigned tasks in this project.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isAdmin && (
            <div className="flex flex-wrap gap-2">
              <OptionSelect
                value={memberToAdd}
                onChange={setMemberToAdd}
                options={availableUsers.map((user) => ({ value: user.id, label: user.name }))}
                className="w-full sm:w-64"
                label="Select a user to add"
                placeholder={availableUsers.length ? 'Select a user' : 'Everyone is already a member'}
              />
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
                    <RoleBadge role={member.role} />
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

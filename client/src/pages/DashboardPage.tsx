import { Link } from 'react-router-dom'
import { FolderKanban } from 'lucide-react'
import EmptyState from '@/components/shared/EmptyState'
import UserAvatar from '@/components/shared/UserAvatar'
import ProjectOverview from '@/components/task-board/ProjectOverview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'
import { statusLabels } from '@/lib/task-options'

function DashboardPage() {
  const { isAdmin, projects, users, tasks, selectedProjectId, isLoading } = useApp()

  const project = projects.find((item) => item.id === selectedProjectId)

  if (!project) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="No projects yet"
        description={isAdmin ? 'Create a project to see its overview here.' : 'Ask an admin to add you to a project.'}
        action={
          <Button asChild>
            <Link to="/projects">Go to projects</Link>
          </Button>
        }
      />
    )
  }

  const projectTasks = tasks.filter((task) => task.projectId === project.id)
  const recentTasks = [...projectTasks].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
  const members = users.filter((user) => project.memberIds.includes(user.id))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{project.name}</h2>
        <p className="text-sm text-muted-foreground">{project.description}</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <ProjectOverview tasks={projectTasks} />
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent tasks</CardTitle>
            <CardDescription>The latest tasks created in this project.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tasks yet.</p>
            ) : (
              <ul className="divide-y">
                {recentTasks.map((task) => (
                  <li key={task.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <div>
                      <p className="text-sm font-medium">{task.title}</p>
                      <p className="text-xs text-muted-foreground">Created {formatDate(task.createdAt)}</p>
                    </div>
                    <Badge variant="secondary">{statusLabels[task.status]}</Badge>
                  </li>
                ))}
              </ul>
            )}
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link to="/tasks">Open task board</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team</CardTitle>
            <CardDescription>{members.length} members</CardDescription>
          </CardHeader>
          <CardContent>
            {members.length === 0 ? (
              <p className="text-sm text-muted-foreground">No members yet.</p>
            ) : (
              <ul className="grid gap-2">
                {members.map((member) => (
                  <li key={member.id}>
                    <UserAvatar user={member} showName />
                  </li>
                ))}
              </ul>
            )}
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link to={`/projects/${project.id}`}>{isAdmin ? 'Manage members' : 'View project'}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default DashboardPage

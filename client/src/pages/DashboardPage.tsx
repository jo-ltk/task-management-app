import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, Check, CircleDashed, Clock3, FolderKanban, ListTodo, UsersRound } from 'lucide-react'
import EmptyState from '@/components/shared/EmptyState'
import UserAvatar from '@/components/shared/UserAvatar'
import ProjectOverview from '@/components/task-board/ProjectOverview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useApp } from '@/context/app-context'
import { formatDate } from '@/lib/format'
import { priorityLabels, statusLabels } from '@/lib/task-options'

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
  const completedCount = projectTasks.filter((task) => task.status === 'completed').length
  const completion = projectTasks.length ? Math.round((completedCount / projectTasks.length) * 100) : 0
  return (
    <div className="mx-auto max-w-[1440px] space-y-8 pb-8 sm:space-y-10">
      <section className="relative overflow-hidden border border-still-ink/10 bg-still-paper px-5 py-6 shadow-[0_12px_35px_rgb(16_20_10/5%)] sm:px-8 sm:py-8">
        <div aria-hidden="true" className="absolute -right-16 -top-24 size-72 rounded-full border border-still-terracotta/15 sm:-right-8 sm:-top-32 sm:size-96" />
        <div aria-hidden="true" className="absolute -right-8 -top-16 size-56 rounded-full border border-still-terracotta/10 sm:right-8 sm:-top-24 sm:size-80" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-still-terracotta-dark">
              <span className="size-1.5 rounded-full bg-still-terracotta" /> Your workspace
            </p>
            <h2 className="font-heading text-4xl leading-[0.98] tracking-tight sm:text-5xl">{project.name}</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-still-muted sm:text-base">{project.description || 'A shared space to keep the work clear and moving.'}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="gap-2">
              <Link to="/tasks">Go to task board <ArrowUpRight className="size-4" /></Link>
            </Button>
            <Button asChild variant="outline" className="gap-2 bg-still-paper/80">
              <Link to="/projects">All projects <FolderKanban className="size-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <ProjectOverview tasks={projectTasks} />
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(18rem,0.8fr)]">
        <Card className="overflow-hidden border-still-ink/10 bg-still-paper shadow-[0_8px_24px_rgb(16_20_10/4%)]">
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4 border-b border-still-ink/10 px-5 py-5 sm:px-6">
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-still-terracotta-dark">Keep the momentum</p>
              <CardTitle className="font-heading text-2xl sm:text-3xl">Recent tasks</CardTitle>
              <CardDescription className="mt-1">A quick look at what the team is working on.</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm" className="gap-1 text-still-terracotta-dark hover:text-still-ink">
              <Link to="/tasks">View all <ArrowUpRight className="size-4" /></Link>
            </Button>
          </CardHeader>
          <CardContent className="px-5 py-2 sm:px-6">
            {recentTasks.length === 0 ? (
              <div className="py-10 text-center">
                <ListTodo className="mx-auto mb-3 size-7 text-still-terracotta" />
                <p className="font-heading text-xl">A fresh start</p>
                <p className="mt-1 text-sm text-muted-foreground">Add the first task to get this project moving.</p>
                <Button asChild variant="outline" size="sm" className="mt-4"><Link to="/tasks">Open task board</Link></Button>
              </div>
            ) : (
              <ul className="divide-y divide-still-ink/10">
                {recentTasks.map((task) => {
                  const assignee = users.find((user) => user.id === task.assigneeId)
                  const StatusIcon = task.status === 'completed' ? Check : task.status === 'in-progress' ? CircleDashed : Clock3
                  return (
                    <li key={task.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 sm:flex-nowrap">
                      <span className={`grid size-9 shrink-0 place-items-center ${task.status === 'completed' ? 'bg-still-moss/10 text-still-moss' : task.status === 'in-progress' ? 'bg-still-terracotta/15 text-still-terracotta-dark' : 'bg-still-sand text-still-muted'}`}>
                        <StatusIcon className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{task.title}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span>{statusLabels[task.status]}</span>
                          <span className="inline-flex items-center gap-1"><CalendarDays className="size-3" />{task.dueDate ? formatDate(task.dueDate) : `Added ${formatDate(task.createdAt)}`}</span>
                        </div>
                      </div>
                      <Badge variant={task.priority === 'high' ? 'destructive' : task.priority === 'medium' ? 'outline' : 'secondary'} className="order-2 sm:order-none">{priorityLabels[task.priority]}</Badge>
                      {assignee ? <div className="order-1 sm:order-none"><UserAvatar user={assignee} /></div> : <span className="order-1 text-xs text-muted-foreground sm:order-none">Unassigned</span>}
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <Card className="border-0 bg-still-ink text-still-cream shadow-[0_8px_24px_rgb(16_20_10/8%)]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-still-terracotta">Project pulse</p>
                  <CardTitle className="font-heading text-2xl text-still-cream">Progress</CardTitle>
                </div>
                <span className="font-heading text-4xl text-still-cream">{completion}<span className="text-xl">%</span></span>
              </div>
              <CardDescription className="text-still-cream/65">{completedCount} of {projectTasks.length} tasks complete</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-2 overflow-hidden bg-still-cream/15"><div className="h-full bg-still-terracotta transition-[width]" style={{ width: `${completion}%` }} /></div>
              <div className="mt-5 flex items-center justify-between border-t border-still-cream/15 pt-4 text-sm">
                <span className="inline-flex items-center gap-2 text-still-cream/70"><UsersRound className="size-4" /> Team</span>
                <span>{members.length} {members.length === 1 ? 'member' : 'members'}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-still-ink/10 bg-still-sand/55 shadow-[0_8px_24px_rgb(16_20_10/4%)]">
            <CardHeader className="pb-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-still-terracotta-dark">People behind the progress</p>
              <CardTitle className="font-heading text-2xl">Your team</CardTitle>
              <CardDescription>{members.length} {members.length === 1 ? 'person is' : 'people are'} on this project.</CardDescription>
            </CardHeader>
            <CardContent>
              {members.length === 0 ? (
                <p className="py-3 text-sm text-muted-foreground">No members yet.</p>
              ) : (
                <ul className="grid gap-3">
                  {members.slice(0, 5).map((member) => <li key={member.id}><UserAvatar user={member} showName /></li>)}
                </ul>
              )}
              <Button asChild variant="outline" size="sm" className="mt-5 w-full border-still-ink/15 bg-still-paper/70">
                <Link to={`/projects/${project.id}`}>{isAdmin ? 'Manage project team' : 'View project details'}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage

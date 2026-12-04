import { CircleCheck, Clock, ListTodo, Loader } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Task } from '@/types/task'

interface ProjectOverviewProps {
  tasks: Task[]
}

function ProjectOverview({ tasks }: ProjectOverviewProps) {
  const countByStatus = (status: Task['status']) =>
    tasks.filter((task) => task.status === status).length

  const stats = [
    { title: 'Total Tasks', value: tasks.length, icon: ListTodo },
    { title: 'Todo', value: countByStatus('todo'), icon: Clock },
    { title: 'In Progress', value: countByStatus('in-progress'), icon: Loader },
    { title: 'Completed', value: countByStatus('completed'), icon: CircleCheck },
  ]

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="border-border/70 shadow-[0_2px_8px_rgb(16_20_10/4%)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-sans text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="font-heading text-4xl">{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  )
}

export default ProjectOverview

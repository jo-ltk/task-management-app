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
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  )
}

export default ProjectOverview

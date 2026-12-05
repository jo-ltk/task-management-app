import { CircleCheck, Clock3, ListTodo, LoaderCircle } from 'lucide-react'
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
    { title: 'Pending', value: countByStatus('todo'), icon: Clock3 },
    { title: 'In progress', value: countByStatus('in-progress'), icon: LoaderCircle },
    { title: 'Completed', value: countByStatus('completed'), icon: CircleCheck },
  ]

  return (
    <section aria-label="Project task totals" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={stat.title} className={`border-still-ink/10 shadow-[0_6px_18px_rgb(16_20_10/4%)] ${index === 0 ? 'bg-still-ink text-still-cream' : 'bg-still-paper'}`}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className={`font-sans text-[10px] font-semibold uppercase tracking-[0.16em] ${index === 0 ? 'text-still-cream/65' : 'text-muted-foreground'}`}>
              {stat.title}
            </CardTitle>
            <span className={`grid size-9 place-items-center ${index === 0 ? 'bg-still-cream/10 text-still-terracotta' : 'bg-still-sand text-still-terracotta-dark'}`}><stat.icon className="size-4" /></span>
          </CardHeader>
          <CardContent>
            <p className={`font-heading text-4xl leading-none ${index === 0 ? 'text-still-cream' : 'text-still-ink'}`}>{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  )
}

export default ProjectOverview

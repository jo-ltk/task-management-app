import { useLocation, useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import NotificationsMenu from '@/components/task-board/NotificationsMenu'
import UserMenu from '@/components/task-board/UserMenu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useApp } from '@/context/app-context'

function DashboardHeader() {
  const { currentUser, projects, selectedProjectId, selectProject, search, setSearch } = useApp()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const handleSearch = (value: string) => {
    setSearch(value)
    // Search results are shown on the Tasks page.
    if (pathname !== '/tasks') navigate('/tasks')
  }

  return (
    <header className="flex flex-wrap items-center gap-2 border-b border-still-ink/10 bg-still-paper/90 px-3 py-3 backdrop-blur-sm sm:gap-3 sm:px-5 md:px-8">
      <SidebarTrigger />
      <Separator orientation="vertical" className="hidden h-6 sm:block" />

      <div className="mr-auto min-w-0 flex-1 sm:flex-initial">
        <h1 className="truncate font-heading text-lg leading-tight sm:text-xl md:text-2xl">Welcome back, {currentUser?.name.split(' ')[0]}</h1>
        <p className="hidden text-xs text-muted-foreground sm:block md:text-sm">A little progress goes a long way.</p>
      </div>

      <Select value={selectedProjectId} onValueChange={selectProject} disabled={projects.length === 0}>
        <SelectTrigger className="order-3 w-full bg-still-cream/45 sm:order-none sm:w-40 lg:w-48" aria-label="Select project">
          <SelectValue placeholder="No projects" />
        </SelectTrigger>
        <SelectContent>
          {projects.map((project) => (
            <SelectItem key={project.id} value={project.id}>
              {project.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="relative order-4 w-full sm:order-none sm:w-44 lg:w-56">
        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search tasks..."
          aria-label="Search tasks"
          className="pl-8"
          value={search}
          onChange={(event) => handleSearch(event.target.value)}
        />
      </div>

      <NotificationsMenu />
      <UserMenu />
    </header>
  )
}

export default DashboardHeader

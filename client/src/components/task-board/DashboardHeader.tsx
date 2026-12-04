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
    <header className="flex flex-wrap items-center gap-3 border-b border-border/70 bg-[#FFF9EA]/80 px-4 py-3 backdrop-blur-sm md:px-8">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-6" />

      <div className="mr-auto">
        <h1 className="font-heading text-xl leading-tight md:text-2xl">Welcome back, {currentUser?.name.split(' ')[0]}</h1>
        <p className="text-xs text-muted-foreground md:text-sm">Here's what's happening with your projects.</p>
      </div>

      <Select value={selectedProjectId} onValueChange={selectProject} disabled={projects.length === 0}>
        <SelectTrigger className="w-44" aria-label="Select project">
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

      <div className="relative order-last w-full sm:order-none sm:w-52 lg:w-64">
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

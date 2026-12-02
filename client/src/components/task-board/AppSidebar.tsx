import { NavLink, useLocation } from 'react-router-dom'
import { CheckSquare, FolderKanban, LayoutDashboard, ListTodo, Shield, Users, type LucideIcon } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { useApp } from '@/context/app-context'

interface NavItem {
  title: string
  path: string
  icon: LucideIcon
}

const mainItems: NavItem[] = [
  { title: 'Dashboard', path: '/', icon: LayoutDashboard },
  { title: 'Tasks', path: '/tasks', icon: ListTodo },
  { title: 'Projects', path: '/projects', icon: FolderKanban },
]

// Only visible to admins.
const adminItems: NavItem[] = [
  { title: 'Users', path: '/users', icon: Users },
  { title: 'Roles', path: '/roles', icon: Shield },
]

function AppSidebar() {
  const { currentUser } = useApp()
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()

  const isActive = (path: string) => (path === '/' ? pathname === '/' : pathname.startsWith(path))

  const renderItems = (items: NavItem[]) => (
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem key={item.path}>
          <SidebarMenuButton asChild isActive={isActive(item.path)} tooltip={item.title}>
            <NavLink to={item.path} onClick={() => setOpenMobile(false)}>
              <item.icon />
              <span>{item.title}</span>
            </NavLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="TaskFlow" asChild>
              <NavLink to="/" onClick={() => setOpenMobile(false)}>
                <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <CheckSquare className="size-4" />
                </div>
                <span className="font-semibold">TaskFlow</span>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>{renderItems(mainItems)}</SidebarGroupContent>
        </SidebarGroup>

        {currentUser?.role === 'admin' && (
          <SidebarGroup>
            <SidebarGroupLabel>Administration</SidebarGroupLabel>
            <SidebarGroupContent>{renderItems(adminItems)}</SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  )
}

export default AppSidebar

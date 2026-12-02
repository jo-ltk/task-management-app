import type { Role } from '@/types/user'

export interface Permission {
  name: string
  description: string
  roles: Role[]
}

// Mock permission matrix shown on the Roles page.
export const permissions: Permission[] = [
  { name: 'View dashboard and projects', description: 'See project overview, tasks and members.', roles: ['admin', 'user'] },
  { name: 'Manage tasks', description: 'Create, edit, move and delete tasks.', roles: ['admin', 'user'] },
  { name: 'Manage projects', description: 'Create and edit projects, add or remove members.', roles: ['admin', 'user'] },
  { name: 'Delete projects', description: 'Permanently remove a project and its tasks.', roles: ['admin'] },
  { name: 'Manage users', description: 'Add, edit and deactivate user accounts.', roles: ['admin'] },
  { name: 'Manage roles', description: 'Change the role assigned to a user.', roles: ['admin'] },
]

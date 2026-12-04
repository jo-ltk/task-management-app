import type { Role } from '@/types/user'

export interface Permission {
  name: string
  description: string
  roles: Role[]
}

// Permission matrix shown on the Roles page. The API enforces the same rules.
export const permissions: Permission[] = [
  { name: 'View dashboard and projects', description: 'Users see the projects they are a member of.', roles: ['admin', 'user'] },
  { name: 'Create and move tasks', description: 'Create tasks, change their status and reorder them.', roles: ['admin', 'user'] },
  { name: 'Edit tasks', description: 'Users can edit tasks they created or are assigned to.', roles: ['admin', 'user'] },
  { name: 'Delete tasks', description: 'Users can delete tasks they created.', roles: ['admin', 'user'] },
  { name: 'Manage projects', description: 'Create and edit projects, add or remove members.', roles: ['admin'] },
  { name: 'Delete projects', description: 'Permanently remove a project and its tasks.', roles: ['admin'] },
  { name: 'Manage users', description: 'Add, edit and deactivate user accounts.', roles: ['admin'] },
  { name: 'Manage roles', description: 'Change the role assigned to a user.', roles: ['admin'] },
]

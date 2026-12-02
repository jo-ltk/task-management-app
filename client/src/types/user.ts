export type Role = 'admin' | 'user'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  isActive: boolean
  createdAt: string
}

export type UserFormValues = Pick<User, 'name' | 'email' | 'role'>

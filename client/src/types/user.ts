export type Role = 'admin' | 'user'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  isActive: boolean
  createdAt: string
}

export interface UserFormValues {
  name: string
  email: string
  role: Role
  password: string // required for a new user, empty keeps the current one when editing
}

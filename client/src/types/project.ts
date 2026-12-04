import type { Role } from './user'

export interface Project {
  id: string
  name: string
  description: string
  memberIds: string[]
  createdById: string | null
  createdAt: string
  updatedAt: string
}

export type ProjectFormValues = Pick<Project, 'name' | 'description'>

export interface ProjectMember {
  id: string // user id
  name: string
  email: string
  role: Role
  isActive: boolean
  joinedAt: string
}

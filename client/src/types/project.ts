export interface Project {
  id: string
  name: string
  description: string
  memberIds: string[]
  createdAt: string
}

export type ProjectFormValues = Pick<Project, 'name' | 'description'>

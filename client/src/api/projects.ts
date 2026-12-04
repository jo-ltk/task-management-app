import type { Project, ProjectFormValues, ProjectMember } from '@/types/project'
import { apiRequest } from './client'

export const listProjects = () => apiRequest<Project[]>('GET', '/projects')

export const getProject = (id: string) => apiRequest<Project>('GET', `/projects/${id}`)

export const createProject = (values: ProjectFormValues) => apiRequest<Project>('POST', '/projects', values)

export const updateProject = (id: string, values: ProjectFormValues) =>
  apiRequest<Project>('PATCH', `/projects/${id}`, values)

export const deleteProject = (id: string) => apiRequest<void>('DELETE', `/projects/${id}`)

export const listMembers = (id: string) => apiRequest<ProjectMember[]>('GET', `/projects/${id}/members`)

export const addMember = (id: string, userId: string) =>
  apiRequest<ProjectMember>('POST', `/projects/${id}/members`, { userId })

export const removeMember = (id: string, userId: string) =>
  apiRequest<void>('DELETE', `/projects/${id}/members/${userId}`)

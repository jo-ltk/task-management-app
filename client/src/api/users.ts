import type { Role, User } from '@/types/user'
import { apiRequest } from './client'

export const listUsers = () => apiRequest<User[]>('GET', '/users')

export const createUser = (values: { name: string; email: string; password: string; role: Role }) =>
  apiRequest<User>('POST', '/users', values)

export const updateUser = (id: string, values: { name?: string; email?: string; password?: string }) =>
  apiRequest<User>('PATCH', `/users/${id}`, values)

export const changeRole = (id: string, role: Role) => apiRequest<User>('PATCH', `/users/${id}/role`, { role })

export const changeStatus = (id: string, isActive: boolean) =>
  apiRequest<User>('PATCH', `/users/${id}/status`, { isActive })

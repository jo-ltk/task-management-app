import type { User } from '@/types/user'
import { apiRequest } from './client'

export const login = (email: string, password: string) =>
  apiRequest<{ token: string; user: User }>('POST', '/auth/login', { email, password })

export const getMe = () => apiRequest<User>('GET', '/auth/me')

export const updateMe = (values: { name?: string; email?: string }) => apiRequest<User>('PATCH', '/auth/me', values)

export const logout = () => apiRequest<void>('POST', '/auth/logout')

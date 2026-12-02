import type { User } from '@/types/user'

export const mockUsers: User[] = [
  { id: 'u1', name: 'Joel Thomas', email: 'joel@taskflow.dev', role: 'admin', isActive: true, createdAt: '2026-09-01' },
  { id: 'u2', name: 'Ava Chen', email: 'ava@taskflow.dev', role: 'user', isActive: true, createdAt: '2026-09-04' },
  { id: 'u3', name: 'Liam Park', email: 'liam@taskflow.dev', role: 'user', isActive: true, createdAt: '2026-09-10' },
  { id: 'u4', name: 'Noah Smith', email: 'noah@taskflow.dev', role: 'user', isActive: true, createdAt: '2026-09-18' },
  { id: 'u5', name: 'Mia Torres', email: 'mia@taskflow.dev', role: 'admin', isActive: true, createdAt: '2026-10-02' },
  { id: 'u6', name: 'Ethan Brooks', email: 'ethan@taskflow.dev', role: 'user', isActive: false, createdAt: '2026-10-15' },
]

import type { Notification } from '@/types/notification'

export const mockNotifications: Notification[] = [
  { id: 'n1', message: 'Ava Chen moved "Build pricing table" to In Progress', createdAt: '2026-12-02T09:30:00', read: false },
  { id: 'n2', message: 'You were assigned "Build login screen"', createdAt: '2026-12-01T16:10:00', read: false },
  { id: 'n3', message: 'Mia Torres joined Mobile App', createdAt: '2026-11-30T11:00:00', read: true },
]

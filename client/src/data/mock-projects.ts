import type { Project } from '@/types/project'

export const mockProjects: Project[] = [
  {
    id: 'website',
    name: 'Website Redesign',
    description: 'Refresh the marketing site and onboarding flow.',
    memberIds: ['u1', 'u2', 'u3', 'u4', 'u5'],
    createdAt: '2026-10-01',
  },
  {
    id: 'mobile',
    name: 'Mobile App',
    description: 'Ship the first version of the iOS and Android apps.',
    memberIds: ['u1', 'u2', 'u5'],
    createdAt: '2026-10-12',
  },
  {
    id: 'api',
    name: 'API Platform',
    description: 'Public API, docs and developer tooling.',
    memberIds: ['u3', 'u4', 'u5'],
    createdAt: '2026-11-03',
  },
]

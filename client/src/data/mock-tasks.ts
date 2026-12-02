import type { Task } from '@/types/task'

export const mockTasks: Task[] = [
  { id: 't1', projectId: 'website', title: 'Design landing page hero', description: 'Explore three hero layouts and pick one with the team.', status: 'todo', priority: 'high', assigneeId: 'u2', createdAt: '2026-11-24' },
  { id: 't2', projectId: 'website', title: 'Write onboarding copy', description: 'Short, friendly copy for the three onboarding steps.', status: 'todo', priority: 'low', assigneeId: 'u3', createdAt: '2026-11-26' },
  { id: 't3', projectId: 'website', title: 'Set up analytics events', description: 'Track sign-ups, pricing views and CTA clicks.', status: 'todo', priority: 'medium', assigneeId: 'u4', createdAt: '2026-11-28' },
  { id: 't4', projectId: 'website', title: 'Build pricing table', description: 'Responsive pricing table with monthly and yearly toggle.', status: 'in-progress', priority: 'high', assigneeId: 'u2', createdAt: '2026-11-20' },
  { id: 't5', projectId: 'website', title: 'Implement dark mode toggle', description: 'Persist the preference and respect the system setting.', status: 'in-progress', priority: 'medium', assigneeId: 'u5', createdAt: '2026-11-22' },
  { id: 't6', projectId: 'website', title: 'Audit accessibility issues', description: 'Run an audit and list contrast and keyboard problems.', status: 'in-progress', priority: 'low', assigneeId: 'u3', createdAt: '2026-11-25' },
  { id: 't7', projectId: 'website', title: 'Create brand style guide', description: 'Colors, typography and spacing rules in one document.', status: 'completed', priority: 'medium', assigneeId: 'u5', createdAt: '2026-11-10' },
  { id: 't8', projectId: 'website', title: 'Migrate to new hosting', description: 'Move DNS and deploy pipeline to the new provider.', status: 'completed', priority: 'high', assigneeId: 'u4', createdAt: '2026-11-12' },
  { id: 't9', projectId: 'mobile', title: 'Set up navigation shell', description: 'Tab bar and stack navigation for both platforms.', status: 'completed', priority: 'high', assigneeId: 'u2', createdAt: '2026-11-05' },
  { id: 't10', projectId: 'mobile', title: 'Build login screen', description: 'Email and password form with validation.', status: 'in-progress', priority: 'high', assigneeId: 'u1', createdAt: '2026-11-18' },
  { id: 't11', projectId: 'mobile', title: 'Push notification prototype', description: 'Verify delivery on a physical device.', status: 'todo', priority: 'medium', assigneeId: null, createdAt: '2026-11-27' },
  { id: 't12', projectId: 'api', title: 'Draft OpenAPI specification', description: 'Describe the public endpoints and error formats.', status: 'in-progress', priority: 'high', assigneeId: 'u3', createdAt: '2026-11-15' },
  { id: 't13', projectId: 'api', title: 'Add rate limiting', description: 'Per-key limits with clear response headers.', status: 'todo', priority: 'medium', assigneeId: 'u4', createdAt: '2026-11-29' },
  { id: 't14', projectId: 'api', title: 'Publish developer docs', description: 'Getting started guide and endpoint reference.', status: 'todo', priority: 'low', assigneeId: 'u5', createdAt: '2026-11-30' },
]

import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description: ReactNode
  action?: ReactNode
  children?: ReactNode
}

function PageHeader({ title, description, action, children }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <h2 className="font-heading text-3xl tracking-tight md:text-4xl">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
        {children}
      </div>
      {action}
    </div>
  )
}

export default PageHeader

import type { ReactNode } from 'react'

// Card used instead of a table row on small screens.
export function MobileCard({ children }: { children: ReactNode }) {
  return (
    <article className="min-w-0 rounded-lg border border-still-ink/10 bg-still-paper p-3 shadow-[0_2px_8px_rgb(16_20_10/4%)]">
      {children}
    </article>
  )
}

export function MobileField({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <p className="mb-1 text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      {children}
    </div>
  )
}

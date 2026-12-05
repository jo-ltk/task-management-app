import { ArrowUpRight } from 'lucide-react'
import { cn } from 'cn'

const variants = {
  cream: 'bg-still-cream text-still-ink',
  dark: 'bg-still-ink text-still-cream',
  link: '',
}

type LandingButtonProps = {
  variant?: keyof typeof variants
  arrow?: boolean
  className?: string
  onClick?: () => void
  children: React.ReactNode
}

export default function LandingButton({ variant = 'cream', arrow = true, className, onClick, children }: LandingButtonProps) {
  return (
    <button type="button" onClick={onClick} className={cn('inline-flex items-center gap-2 font-medium', variants[variant], className)}>
      {children}
      {arrow && <ArrowUpRight className="size-4" />}
    </button>
  )
}

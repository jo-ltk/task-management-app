import { ArrowUpRight } from 'lucide-react'
import { cn } from 'cn'

const variants = {
  cream: 'bg-still-cream font-medium text-still-ink transition-colors hover:bg-still-sand',
  dark: 'bg-still-ink font-medium text-still-cream transition-colors hover:bg-still-ink-secondary',
  glass: 'bg-still-ink/40 font-medium text-still-cream transition-colors hover:bg-still-ink/60',
  link: 'transition-opacity hover:opacity-70',
}

type LandingButtonProps = React.ComponentProps<'button'> & {
  variant?: keyof typeof variants
  arrow?: boolean
}

export default function LandingButton({ variant = 'cream', arrow = true, className, children, ...props }: LandingButtonProps) {
  return (
    <button type="button" {...props} className={cn('inline-flex items-center gap-2', variants[variant], className)}>
      {children}
      {arrow && <ArrowUpRight className="size-4" />}
    </button>
  )
}

import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'

interface FormFieldProps {
  label: string
  id?: string
  error?: string
  hint?: string
  children: ReactNode
}

function FormField({ label, id, error, hint, children }: FormFieldProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export default FormField

export function FormError({ message }: { message: string }) {
  if (!message) return null
  return <p className="rounded-md bg-destructive/10 p-2 text-sm text-destructive">{message}</p>
}

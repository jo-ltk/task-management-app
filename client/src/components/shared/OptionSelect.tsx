import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Option } from '@/lib/task-options'

interface OptionSelectProps {
  value: string
  onChange: (value: string) => void
  options: Option[]
  className?: string
  size?: 'sm' | 'default'
  label?: string
  placeholder?: string
  disabled?: boolean
}

function OptionSelect({ value, onChange, options, className, size, label, placeholder, disabled }: OptionSelectProps) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger size={size} className={className} aria-label={label}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default OptionSelect

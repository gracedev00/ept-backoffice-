import { cn, getRoleBadgeClass, getRoleLabel, getStatusBadgeClass, getStatusLabel } from '@/lib/utils'

interface StatusBadgeProps {
  type: 'role' | 'status' | 'gateway'
  value: string
  className?: string
}

export function StatusBadge({ type, value, className }: StatusBadgeProps) {
  let badgeClass = ''
  let label = value

  if (type === 'role') {
    badgeClass = getRoleBadgeClass(value)
    label = getRoleLabel(value)
  } else if (type === 'status') {
    badgeClass = getStatusBadgeClass(value)
    label = getStatusLabel(value)
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium',
        badgeClass,
        className
      )}
    >
      {label}
    </span>
  )
}

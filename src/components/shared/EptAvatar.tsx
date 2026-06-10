import { getInitials, getAvatarColor } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface EptAvatarProps {
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-11 h-11 text-base',
}

export function EptAvatar({ name, size = 'md', className }: EptAvatarProps) {
  const { bg, text } = getAvatarColor(name)
  const initials = getInitials(name)

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-medium flex-shrink-0',
        sizes[size],
        className
      )}
      style={{ backgroundColor: bg, color: text }}
      aria-label={name}
    >
      {initials}
    </div>
  )
}

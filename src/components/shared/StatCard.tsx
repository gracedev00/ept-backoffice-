import type { LucideIcon } from 'lucide-react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  accent?: 'blue' | 'gold' | 'red' | 'orange' | 'green'
  trend?: { value: number; label: string }
  loading?: boolean
}

const accentColors = {
  blue:   { border: '#1A3A8F', iconBg: '#D4E0FA', iconColor: '#1A3A8F' },
  gold:   { border: '#E8B800', iconBg: '#FEF3C7', iconColor: '#92600A' },
  red:    { border: '#CC1F1F', iconBg: '#FEE2E2', iconColor: '#991B1B' },
  orange: { border: '#E85D10', iconBg: '#FDE8D8', iconColor: '#C04A0A' },
  green:  { border: '#1D9E75', iconBg: '#E1F5EE', iconColor: '#0F6E56' },
}

export function StatCard({
  label, value, icon: Icon, accent = 'blue', trend, loading
}: StatCardProps) {
  const colors = accentColors[accent]

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-24 mb-3" />
        <div className="h-8 bg-gray-200 rounded w-16" />
      </div>
    )
  }

  return (
    <div
      className="bg-white rounded-lg border border-gray-200 p-4"
      style={{ borderLeft: `3px solid ${colors.border}` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 mb-1">{label}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {trend && (
            <div className={cn(
              'flex items-center gap-1 mt-1 text-xs',
              trend.value >= 0 ? 'text-green-600' : 'text-red-600'
            )}>
              {trend.value >= 0
                ? <TrendingUp className="w-3 h-3" />
                : <TrendingDown className="w-3 h-3" />
              }
              <span>{trend.value >= 0 ? '+' : ''}{trend.value}% {trend.label}</span>
            </div>
          )}
        </div>
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: colors.iconBg }}
        >
          <Icon className="w-5 h-5" style={{ color: colors.iconColor }} />
        </div>
      </div>
    </div>
  )
}

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Checkbox } from "@/components/ui/checkbox"
import { ChevronLeft, ChevronRight } from "lucide-react"

export interface ColumnDef<T> {
  key: string
  header: string
  render?: (item: T) => ReactNode
  className?: string
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[]
  data: T[]
  totalPages?: number
  currentPage?: number
  onPageChange?: (page: number) => void
  loading?: boolean
  selectable?: boolean
  selectedIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  getRowId: (item: T) => string
  onRowClick?: (item: T) => void
}

const ROWS_PER_SKELETON = 5
const SKELETON_COLS = 5

function SkeletonRow() {
  return (
    <tr>
      {Array.from({ length: SKELETON_COLS }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton className="h-4 w-full" />
        </td>
      ))}
    </tr>
  )
}

export default function DataTable<T>({
  columns,
  data,
  totalPages = 1,
  currentPage = 0,
  onPageChange,
  loading = false,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  getRowId,
  onRowClick,
}: DataTableProps<T>) {
  const allSelected = data.length > 0 && data.every((item) => selectedIds.includes(getRowId(item)))
  const someSelected = data.some((item) => selectedIds.includes(getRowId(item)))

  const handleSelectAll = () => {
    if (!onSelectionChange) return
    if (allSelected) {
      onSelectionChange(selectedIds.filter((id) => !data.some((item) => getRowId(item) === id)))
    } else {
      const newIds = [...selectedIds]
      for (const item of data) {
        const id = getRowId(item)
        if (!newIds.includes(id)) {
          newIds.push(id)
        }
      }
      onSelectionChange(newIds)
    }
  }

  const handleSelect = (id: string) => {
    if (!onSelectionChange) return
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((x) => x !== id))
    } else {
      onSelectionChange([...selectedIds, id])
    }
  }

  const pageNumbers = Array.from({ length: Math.max(1, totalPages) }, (_, i) => i)

  const renderPagination = () => {
    const total = Math.max(1, totalPages)
    const current = currentPage + 1
    const showPages = pageNumbers.filter((p) => {
      const page = p + 1
      return page === 1 || page === total || Math.abs(page - current) <= 1
    })

    return (
      <div className="flex items-center justify-between border-t px-4 py-3">
        <div className="text-sm text-muted-foreground">
          Page {current} sur {total}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            disabled={currentPage === 0}
            onClick={() => onPageChange?.(currentPage - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          {showPages.map((p, idx) => {
            const prev = showPages[idx - 1]
            const showEllipsis = prev !== undefined && p - prev > 1
            return (
              <span key={p} className="flex items-center gap-1">
                {showEllipsis && <span className="px-1 text-muted-foreground">...</span>}
                <Button
                  variant={p === currentPage ? "default" : "outline"}
                  size="icon"
                  className="h-8 w-8 text-xs"
                  onClick={() => onPageChange?.(p)}
                >
                  {p + 1}
                </Button>
              </span>
            )
          })}
          <Button
            variant="outline"
            size="icon"
            disabled={currentPage >= totalPages - 1}
            onClick={() => onPageChange?.(currentPage + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="overflow-hidden rounded-lg border">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              {selectable && <th className="w-10 px-4 py-3" />}
              {columns.map((col) => (
                <th key={col.key} className={cn("px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground", col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: ROWS_PER_SKELETON }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="overflow-hidden rounded-lg border">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              {selectable && <th className="w-10 px-4 py-3" />}
              {columns.map((col) => (
                <th key={col.key} className={cn("px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground", col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
        </table>
        <div className="flex flex-col items-center justify-center py-12 text-sm text-muted-foreground">
          Aucune donnée trouvée.
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <Checkbox
                    checked={allSelected ? true : someSelected ? "indeterminate" : false}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
              )}
              {columns.map((col) => (
                <th key={col.key} className={cn("px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground", col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item) => {
              const id = getRowId(item)
              const selected = selectedIds.includes(id)
              return (
                <tr
                  key={id}
                  className={cn(
                    "border-b last:border-0 transition-colors hover:bg-muted/50",
                    onRowClick && "cursor-pointer",
                    selected && "bg-primary/5",
                  )}
                  onClick={() => onRowClick?.(item)}
                >
                  {selectable && (
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selected}
                        onCheckedChange={() => handleSelect(id)}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className={cn("px-4 py-3 text-sm", col.className)}>
                      {col.render ? col.render(item) : (item as Record<string, unknown>)[col.key] as ReactNode}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {onPageChange && renderPagination()}
    </div>
  )
}

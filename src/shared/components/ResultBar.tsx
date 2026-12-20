import { cn } from '../utils/cn'

interface ResultBarProps {
  label: string
  percent: number
  mine?: boolean
  count?: number
}

export function ResultBar({
  label,
  percent,
  mine = false,
  count,
}: ResultBarProps) {
  const value = Number.isFinite(percent)
    ? Math.min(100, Math.max(0, percent))
    : 0

  return (
    <div
      className={cn(
        'relative isolate box-border flex min-h-10 items-center justify-between gap-1.5 overflow-hidden rounded-[8px] bg-ui-soft px-3 py-2 text-left text-[14px]/[22px] tracking-normal text-ui-text',
        mine && 'bg-ui-primary-pale',
      )}
    >
      <div
        className={cn(
          'absolute top-0 right-auto bottom-0 left-0 -z-1 bg-ui-border',
          mine && 'bg-ui-primary-tint',
        )}
        aria-hidden="true"
        style={{ width: value + '%' }}
      />
      <span className="flex flex-wrap items-center gap-1.5 wrap-anywhere">
        {label}
        {mine && (
          <span className="rounded-[4px] bg-ui-primary-pale px-[5px] py-0.5 text-[12px]/[18px] font-bold whitespace-nowrap text-ui-primary-dark">
            내 선택
          </span>
        )}
      </span>
      <span className="flex-none text-[13px]/[20px] font-bold">
        {Math.round(value)}%
        {count !== undefined && (
          <small className="ml-[5px] text-[11px] font-medium">{count}표</small>
        )}
      </span>
    </div>
  )
}

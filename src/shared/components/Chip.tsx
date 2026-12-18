import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../utils/cn'

type ChipProps = ComponentPropsWithoutRef<'button'> & {
  selected?: boolean
  count?: number
}

export function Chip({
  selected = false,
  count,
  children,
  className,
  ...props
}: ChipProps) {
  return (
    <button
      {...props}
      type="button"
      className={cn(
        'inline-flex min-h-9 items-center gap-1 rounded-full border border-ui-border bg-white px-3.5 py-0 text-[13px] font-bold text-ui-muted aria-pressed:border-ui-text aria-pressed:bg-ui-text aria-pressed:text-white',
        className,
      )}
      aria-pressed={selected}
    >
      <span>{children}</span>
      {count !== undefined && (
        <span className="font-normal text-ui-subtle">{count}</span>
      )}
    </button>
  )
}

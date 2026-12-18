import { type ComponentPropsWithoutRef } from 'react'
import check from '../../assets/ui/64541da7365f4f11.svg'
import { cn } from '../utils/cn'

interface VoteOptionProps extends ComponentPropsWithoutRef<'button'> {
  selected?: boolean
  marker?: string
}

export function VoteOption({
  selected = false,
  marker,
  children,
  className,
  ...props
}: VoteOptionProps) {
  return (
    <button
      {...props}
      type="button"
      className={cn(
        'box-border flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-[8px] border border-ui-border bg-white px-3 py-2 text-left text-ui-text inherit-font text-[14px] disabled:cursor-default disabled:opacity-62',
        selected && 'border-ui-strong bg-ui-soft font-semibold text-ui-strong',
        className,
      )}
      aria-pressed={selected}
    >
      {marker && <span className="font-bold">{marker}</span>}
      <span className="flex-1 wrap-anywhere">{children}</span>
      {selected && <img className="block flex-none" src={check} alt="" />}
    </button>
  )
}

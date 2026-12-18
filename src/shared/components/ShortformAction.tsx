import { type ComponentPropsWithoutRef, type ReactNode } from 'react'
import comment from '../../assets/ui/027c37495f071d1a.svg'
import { cn } from '../utils/cn'

interface ShortformActionProps extends ComponentPropsWithoutRef<'button'> {
  label: string
  count?: number
  icon?: ReactNode
  direction?: 'vertical' | 'horizontal'
}

export function ShortformAction({
  label,
  count,
  icon,
  direction = 'vertical',
  className,
  ...props
}: ShortformActionProps) {
  return (
    <button
      {...props}
      type="button"
      className={cn(
        'inline-flex min-h-11 min-w-11 cursor-pointer flex-col items-center justify-center gap-1 border-0 bg-transparent px-2 py-1 text-inherit inherit-font text-[13px] font-semibold disabled:cursor-default disabled:opacity-55',
        direction === 'horizontal' && 'flex-row gap-2',
        className,
      )}
      aria-label={count === undefined ? label : label + ' ' + count + '개'}
    >
      {icon ?? <img className="block flex-none" src={comment} alt="" />}
      <span>{count ?? label}</span>
    </button>
  )
}

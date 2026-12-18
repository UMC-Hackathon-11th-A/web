import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import chevron from '../../assets/ui/e5677055ee3e519e.svg'
import { cn } from '../utils/cn'

type MenuRowProps = ComponentPropsWithoutRef<'button'> & {
  value?: ReactNode
  showChevron?: boolean
  tone?: 'default' | 'danger'
}

export function MenuRow({
  children,
  value,
  showChevron = true,
  tone = 'default',
  className,
  ...props
}: MenuRowProps) {
  return (
    <button
      {...props}
      type="button"
      className={cn(
        'flex min-h-12 w-full items-center gap-2 border-0 bg-white p-0 text-left text-ui-text',
        tone === 'danger' && 'text-ui-danger',
        className,
      )}
    >
      <span className="flex-1">{children}</span>
      {value !== undefined && (
        <span className="text-[14px] text-ui-muted">{value}</span>
      )}
      {showChevron && (
        <img className="block flex-none" src={chevron} alt="" />
      )}
    </button>
  )
}

import type { ReactNode } from 'react'
import { cn } from '../utils/cn'

type SectionHeaderProps = {
  children: ReactNode
  variant?: 'large' | 'small' | 'count'
  count?: number
  className?: string
}

const VARIANT_CLASS = {
  large: '',
  small: 'text-[12px] leading-[18px] text-ui-subtle',
  count: 'text-[16px]',
}

export function SectionHeader({
  children,
  variant = 'large',
  count,
  className,
}: SectionHeaderProps) {
  return (
    <h2
      className={cn(
        'm-0 flex items-baseline gap-1.5 text-[18px] leading-[26px] font-bold',
        VARIANT_CLASS[variant],
        className,
      )}
    >
      {children}
      {count !== undefined && (
        <span className="text-[13px] font-normal text-ui-muted">{count}</span>
      )}
    </h2>
  )
}

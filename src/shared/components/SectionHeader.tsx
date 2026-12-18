import './SectionHeader.css'

import type { ReactNode } from 'react'

type SectionHeaderProps = {
  children: ReactNode
  variant?: 'large' | 'small' | 'count'
  count?: number
}

export function SectionHeader({
  children,
  variant = 'large',
  count,
}: SectionHeaderProps) {
  return (
    <h2 className="ui-section-header" data-variant={variant}>
      {children}
      {count !== undefined && <span>{count}</span>}
    </h2>
  )
}

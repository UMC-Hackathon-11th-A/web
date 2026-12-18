import './MenuRow.css'

import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import chevron from '../../assets/ui/e5677055ee3e519e.svg'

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
  className = '',
  ...props
}: MenuRowProps) {
  return (
    <button
      {...props}
      type="button"
      className={'ui-menu-row ' + className}
      data-tone={tone}
    >
      <span>{children}</span>
      {value !== undefined && <span className="ui-menu-value">{value}</span>}
      {showChevron && <img className="ui-icon" src={chevron} alt="" />}
    </button>
  )
}

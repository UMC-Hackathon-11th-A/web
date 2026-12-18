import './Chip.css'

import type { ComponentPropsWithoutRef } from 'react'

type ChipProps = ComponentPropsWithoutRef<'button'> & {
  selected?: boolean
  count?: number
}

export function Chip({
  selected = false,
  count,
  children,
  className = '',
  ...props
}: ChipProps) {
  return (
    <button
      {...props}
      type="button"
      className={'ui-chip ' + className}
      aria-pressed={selected}
    >
      <span>{children}</span>
      {count !== undefined && <span className="ui-chip-count">{count}</span>}
    </button>
  )
}

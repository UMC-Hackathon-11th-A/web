import './ShortformAction.css'

import { type ComponentPropsWithoutRef, type ReactNode } from 'react'
import comment from '../../assets/ui/027c37495f071d1a.svg'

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
  className = '',
  ...props
}: ShortformActionProps) {
  return (
    <button
      {...props}
      type="button"
      className={'ui-shortform-action ' + className}
      data-direction={direction}
      aria-label={count === undefined ? label : label + ' ' + count + '개'}
    >
      {icon ?? <img className="ui-icon" src={comment} alt="" />}
      <span>{count ?? label}</span>
    </button>
  )
}

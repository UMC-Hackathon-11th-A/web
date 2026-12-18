import './VoteOption.css'

import { type ComponentPropsWithoutRef } from 'react'
import check from '../../assets/ui/64541da7365f4f11.svg'

interface VoteOptionProps extends ComponentPropsWithoutRef<'button'> {
  selected?: boolean
  marker?: string
}

export function VoteOption({
  selected = false,
  marker,
  children,
  className = '',
  ...props
}: VoteOptionProps) {
  return (
    <button
      {...props}
      type="button"
      className={'ui-vote-option ' + className}
      aria-pressed={selected}
    >
      {marker && <span className="ui-vote-option-marker">{marker}</span>}
      <span className="ui-vote-option-label">{children}</span>
      {selected && <img className="ui-icon" src={check} alt="" />}
    </button>
  )
}

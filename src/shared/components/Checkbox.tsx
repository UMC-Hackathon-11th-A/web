import './Checkbox.css'

import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import checkIcon from '../../assets/ui/91423047cc498780.svg'

type CheckboxProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'children'
> & { children: ReactNode }

export function Checkbox({
  children,
  className = '',
  ...props
}: CheckboxProps) {
  return (
    <label className={'ui-checkbox ' + className}>
      <input {...props} type="checkbox" />
      <span className="ui-checkbox-mark">
        <img src={checkIcon} alt="" />
      </span>
      <span>{children}</span>
    </label>
  )
}

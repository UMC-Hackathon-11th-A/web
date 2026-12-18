import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import checkIcon from '../../assets/ui/91423047cc498780.svg'
import { cn } from '../utils/cn'

type CheckboxProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'children'
> & { children: ReactNode }

export function Checkbox({ children, className, ...props }: CheckboxProps) {
  return (
    <label
      className={cn(
        'relative inline-flex cursor-pointer items-center gap-2 has-[input:disabled]:cursor-default has-[input:disabled]:opacity-50',
        className,
      )}
    >
      <input
        {...props}
        className="peer absolute m-0 h-6 w-6 opacity-0"
        type="checkbox"
      />
      <span className="grid h-6 w-6 place-items-center rounded-[6px] border border-ui-disabled bg-white peer-checked:border-ui-text peer-checked:bg-ui-text peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ui-primary [&>img]:hidden peer-checked:[&>img]:block">
        <img src={checkIcon} alt="" />
      </span>
      <span>{children}</span>
    </label>
  )
}

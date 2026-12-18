import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '../utils/cn'

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'large' | 'medium'
  icon?: ReactNode
}

const VARIANT_CLASS = {
  primary: 'bg-ui-primary text-white disabled:bg-ui-soft',
  secondary: 'bg-ui-soft text-ui-text',
  ghost: 'border-ui-border bg-transparent text-ui-text',
}

const SIZE_CLASS = {
  large: 'min-h-13 w-full',
  medium: 'min-h-10 w-auto min-w-30 text-[14px]',
}

export function Button({
  variant = 'primary',
  size = 'large',
  icon,
  children,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[10px] border border-transparent px-4 py-0 font-bold disabled:text-ui-disabled',
        VARIANT_CLASS[variant],
        SIZE_CLASS[size],
        className,
      )}
    >
      {icon}
      {children}
    </button>
  )
}

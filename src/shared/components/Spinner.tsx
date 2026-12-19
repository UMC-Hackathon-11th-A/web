import { cn } from '../utils/cn'

interface SpinnerProps {
  label: string
  className?: string
  children?: string
}

export function Spinner({ label, className, children }: SpinnerProps) {
  return (
    <span role="status" aria-label={label} className="inline-grid place-items-center align-middle">
      {children && <span aria-hidden="true" className="invisible col-start-1 row-start-1">{children}</span>}
      <span
        className={cn(
          'col-start-1 row-start-1 box-border size-4 rounded-full border-2 border-solid border-ui-primary-tint border-t-ui-primary-dark border-r-ui-primary-dark motion-safe:animate-spin',
          className,
        )}
      />
    </span>
  )
}

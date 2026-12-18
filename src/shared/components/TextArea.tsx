import { useId, type ComponentPropsWithoutRef } from 'react'
import { cn } from '../utils/cn'

interface TextAreaProps extends ComponentPropsWithoutRef<'textarea'> {
  label: string
  hint?: string
}

export function TextArea({
  label,
  hint,
  id,
  className,
  'aria-describedby': describedBy,
  ...props
}: TextAreaProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = inputId + '-hint'

  return (
    <div className={cn('grid gap-2 text-left text-ui-text', className)}>
      <label className="text-[14px] font-semibold" htmlFor={inputId}>
        {label}
      </label>
      <textarea
        {...props}
        className="box-border min-h-[140px] w-full resize-y rounded-[8px] border border-ui-border bg-ui-field p-3 text-inherit inherit-font placeholder:text-ui-subtle focus:border-ui-primary focus:bg-white focus:outline focus:outline-ui-primary aria-invalid:border-ui-danger aria-invalid:focus:border-ui-danger"
        id={inputId}
        aria-describedby={
          [describedBy, hint && hintId].filter(Boolean).join(' ') || undefined
        }
      />
      {hint && (
        <small className="text-[12px] text-ui-muted" id={hintId}>
          {hint}
        </small>
      )}
    </div>
  )
}

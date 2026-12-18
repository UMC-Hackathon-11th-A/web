import './TextArea.css'

import { useId, type ComponentPropsWithoutRef } from 'react'

interface TextAreaProps extends ComponentPropsWithoutRef<'textarea'> {
  label: string
  hint?: string
}

export function TextArea({
  label,
  hint,
  id,
  className = '',
  'aria-describedby': describedBy,
  ...props
}: TextAreaProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = inputId + '-hint'

  return (
    <div className={'ui-text-area ' + className}>
      <label htmlFor={inputId}>{label}</label>
      <textarea
        {...props}
        id={inputId}
        aria-describedby={
          [describedBy, hint && hintId].filter(Boolean).join(' ') || undefined
        }
      />
      {hint && <small id={hintId}>{hint}</small>}
    </div>
  )
}

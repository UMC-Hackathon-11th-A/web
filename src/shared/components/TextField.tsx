import './TextField.css'

import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import clearIcon from '../../assets/ui/6c12b6daf38387a3.svg'
import errorIcon from '../../assets/ui/39ac07516b8a40db.svg'
import successIcon from '../../assets/ui/5293b5f4ad6713ee.svg'
import dropdownIcon from '../../assets/ui/b107b73bc7d390a7.svg'

interface TextFieldProps extends ComponentPropsWithoutRef<'input'> {
  label: string
  hint?: string
  state?: 'default' | 'error' | 'success'
  leading?: ReactNode
  action?: ReactNode
  onClear?: () => void
  onExpand?: () => void
}

export function TextField({
  label,
  hint,
  state = 'default',
  leading,
  action,
  onClear,
  onExpand,
  id,
  disabled,
  className = '',
  'aria-describedby': describedBy,
  ...props
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = inputId + '-hint'

  return (
    <div className={'ui-text-field ' + className} data-state={state}>
      <label htmlFor={inputId}>{label}</label>
      <div className="ui-text-field-control" data-disabled={disabled}>
        {leading}
        <input
          {...props}
          id={inputId}
          disabled={disabled}
          aria-invalid={state === 'error' || props['aria-invalid']}
          aria-describedby={
            [describedBy, hint && hintId].filter(Boolean).join(' ') || undefined
          }
        />
        {onClear && (
          <button
            type="button"
            aria-label="입력 지우기"
            disabled={disabled}
            onClick={onClear}
          >
            <img className="ui-icon" src={clearIcon} alt="" />
          </button>
        )}
        {onExpand && (
          <button
            type="button"
            aria-label={label + ' 선택 항목 열기'}
            disabled={disabled}
            onClick={onExpand}
          >
            <img className="ui-icon" src={dropdownIcon} alt="" />
          </button>
        )}
        {action}
      </div>
      {hint && (
        <span id={hintId} className="ui-text-field-hint">
          {state !== 'default' && (
            <img
              className="ui-icon"
              src={state === 'error' ? errorIcon : successIcon}
              alt=""
            />
          )}
          {hint}
        </span>
      )}
    </div>
  )
}

import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import clearIcon from '../../assets/ui/6c12b6daf38387a3.svg'
import errorIcon from '../../assets/ui/39ac07516b8a40db.svg'
import successIcon from '../../assets/ui/5293b5f4ad6713ee.svg'
import dropdownIcon from '../../assets/ui/b107b73bc7d390a7.svg'
import { cn } from '../utils/cn'

interface TextFieldProps extends ComponentPropsWithoutRef<'input'> {
  label: string
  /** 로그인처럼 라벨을 화면에 보이지 않는 곳에서 켠다. 스크린 리더에는 계속 읽힌다. */
  hideLabel?: boolean
  hint?: string
  state?: 'default' | 'error' | 'success'
  leading?: ReactNode
  action?: ReactNode
  onClear?: () => void
  onExpand?: () => void
}

const ICON_BUTTON_CLASS =
  'grid min-h-7 min-w-6 cursor-pointer place-items-center border-0 bg-transparent p-0'

const HINT_STATE_CLASS = {
  default: '',
  error: 'text-ui-danger',
  success: 'text-ui-primary-dark',
}

export function TextField({
  label,
  hideLabel = false,
  hint,
  state = 'default',
  leading,
  action,
  onClear,
  onExpand,
  id,
  disabled,
  className,
  'aria-describedby': describedBy,
  ...props
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = inputId + '-hint'

  return (
    <div className={cn('grid gap-2 text-left text-ui-text', className)}>
      <label
        className={cn('text-[14px]/[22px] font-bold', hideLabel && 'sr-only')}
        htmlFor={inputId}
      >
        {label}
      </label>
      <div
        className={cn(
          'box-border flex min-h-12 items-center gap-2 rounded-[12px] border border-ui-border bg-ui-field px-4 py-0 focus-within:border-ui-primary focus-within:bg-white',
          disabled && 'opacity-62',
          state === 'error' &&
            'border-ui-danger focus-within:border-ui-danger',
        )}
      >
        {leading}
        <input
          {...props}
          className="inherit-font min-w-0 flex-1 border-0 bg-transparent px-0 py-2.5 text-[16px]/[24px] text-ui-text outline-none placeholder:text-ui-subtle"
          id={inputId}
          disabled={disabled}
          aria-invalid={state === 'error' || props['aria-invalid']}
          aria-describedby={
            [describedBy, hint && hintId].filter(Boolean).join(' ') || undefined
          }
        />
        {onClear && (
          <button
            className={ICON_BUTTON_CLASS}
            type="button"
            aria-label="입력 지우기"
            disabled={disabled}
            onClick={onClear}
          >
            <img className="block flex-none" src={clearIcon} alt="" />
          </button>
        )}
        {onExpand && (
          <button
            className={ICON_BUTTON_CLASS}
            type="button"
            aria-label={label + ' 선택 항목 열기'}
            disabled={disabled}
            onClick={onExpand}
          >
            <img className="block flex-none" src={dropdownIcon} alt="" />
          </button>
        )}
        {action}
      </div>
      {hint && (
        <span
          id={hintId}
          className={cn(
            'flex items-center gap-1 text-[12px] text-ui-muted',
            HINT_STATE_CLASS[state],
          )}
        >
          {state !== 'default' && (
            <img
              className="block flex-none"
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

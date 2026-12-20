import { useId, type ReactNode } from 'react'
import errorIcon from '../../../assets/ui/39ac07516b8a40db.svg'
import { cn } from '../../../shared/utils/cn'

interface WriteInputProps {
  label?: string
  /** 라벨을 화면에 보이지 않는 칸(선택지 B)을 위한 스크린 리더용 이름 */
  ariaLabel?: string
  leading?: string
  value: string
  placeholder: string
  maxLength: number
  error?: string
  onChange: (value: string) => void
  onBlur: () => void
}

/** 글쓰기 한 줄 입력칸 (Figma Text field). 라벨, 입력, 오류 문구로 이뤄진다. */
export function WriteInput({
  label,
  ariaLabel,
  leading,
  value,
  placeholder,
  maxLength,
  error,
  onChange,
  onBlur,
}: WriteInputProps) {
  const id = useId()

  return (
    <div className="grid gap-2">
      {label && (
        <label
          htmlFor={id}
          className="text-[14px]/[22px] font-bold text-ui-text"
        >
          {label}
        </label>
      )}
      <div
        className={cn(
          'box-border flex h-12 items-center gap-2 rounded-[12px] border border-ui-soft bg-ui-field px-4 focus-within:border-ui-primary',
          error && 'border-ui-danger focus-within:border-ui-danger',
        )}
      >
        {leading && (
          <span
            className="text-[16px]/[24px] font-bold text-ui-subtle"
            aria-hidden="true"
          >
            {leading}
          </span>
        )}
        <input
          id={id}
          className="inherit-font min-w-0 flex-1 border-0 bg-transparent p-0 text-[16px]/[24px] text-ui-text outline-none placeholder:text-ui-subtle"
          aria-label={label ? undefined : ariaLabel}
          aria-invalid={Boolean(error)}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          onChange={(event) => onChange(event.currentTarget.value)}
          onBlur={onBlur}
        />
      </div>
      {error && <WriteError>{error}</WriteError>}
    </div>
  )
}

/** 입력칸 아래 빨간 오류 문구 (Figma Helper, 오류) */
export function WriteError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="m-0 flex items-center gap-1 text-[12px]/[18px] font-medium text-ui-danger"
    >
      <img className="block flex-none" src={errorIcon} alt="" />
      {children}
    </p>
  )
}

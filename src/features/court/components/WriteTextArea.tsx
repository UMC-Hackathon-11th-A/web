import { useId } from 'react'
import { cn } from '../../../shared/utils/cn'
import { WriteError } from './WriteInput'

interface WriteTextAreaProps {
  label: string
  value: string
  placeholder: string
  maxLength: number
  error?: string
  onChange: (value: string) => void
  onBlur: () => void
}

/** 글쓰기 여러 줄 입력칸 (Figma Text area). */
export function WriteTextArea({
  label,
  value,
  placeholder,
  maxLength,
  error,
  onChange,
  onBlur,
}: WriteTextAreaProps) {
  const id = useId()

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-[14px]/[22px] font-bold text-ui-text">
        {label}
      </label>
      <textarea
        id={id}
        className={cn(
          'box-border h-40 w-full resize-none rounded-[12px] border border-ui-soft bg-ui-field px-4 py-3.5 text-[16px]/[24px] text-ui-text outline-none inherit-font placeholder:text-ui-subtle focus:border-ui-primary',
          error && 'border-ui-danger focus:border-ui-danger',
        )}
        aria-invalid={Boolean(error)}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(event) => onChange(event.currentTarget.value)}
        onBlur={onBlur}
      />
      {error && <WriteError>{error}</WriteError>}
    </div>
  )
}

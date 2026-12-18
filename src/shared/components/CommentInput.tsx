import { type FormEvent, type ReactNode } from 'react'
import { Button } from './Button'

interface CommentInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string) => void
  placeholder?: string
  label?: string
  leading?: ReactNode
  maxLength?: number
  disabled?: boolean
}

export function CommentInput({
  value,
  onChange,
  onSubmit,
  placeholder = '의견을 남겨주세요',
  label = '의견',
  leading,
  maxLength,
  disabled,
}: CommentInputProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const comment = value.trim()
    if (comment && !disabled) onSubmit(comment)
  }

  return (
    <form
      className="flex items-center gap-2 rounded-[12px] border border-ui-border bg-ui-field p-2 text-ui-text focus-within:border-ui-primary"
      onSubmit={handleSubmit}
    >
      {leading}
      <input
        className="min-w-0 flex-1 border-0 bg-transparent p-1.5 text-inherit inherit-font text-[14px] outline-none placeholder:text-ui-subtle"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
      <Button type="submit" size="medium" disabled={disabled || !value.trim()}>
        등록
      </Button>
    </form>
  )
}

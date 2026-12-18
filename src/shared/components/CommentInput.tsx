import './CommentInput.css'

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
    <form className="ui-comment-input" onSubmit={handleSubmit}>
      {leading}
      <input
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

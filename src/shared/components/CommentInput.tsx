import { type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { cn } from '../utils/cn'
import { Button } from './Button'
import { Spinner } from './Spinner'

interface CommentInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string) => void
  placeholder?: string
  label?: string
  leading?: ReactNode
  maxLength?: number
  disabled?: boolean
  submitting?: boolean
  hideEmptySubmit?: boolean
  variant?: 'default' | 'inline'
}

export function CommentInput({
  value,
  onChange,
  onSubmit,
  placeholder = '의견을 남겨주세요',
  label = '의견',
  leading,
  maxLength,
  disabled: isDisabled = false,
  submitting = false,
  hideEmptySubmit = false,
  variant = 'default',
}: CommentInputProps) {
  const inline = variant === 'inline'
  const disabled = isDisabled || submitting
  const hasContent = value.trim().length > 0
  const fieldProps = {
    'aria-label': label,
    value,
    placeholder,
    maxLength,
    disabled,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.currentTarget.value),
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const comment = value.trim()
    if (comment && !disabled) onSubmit(comment)
  }

  return (
    <form
      className={cn(
        'flex items-center gap-2 rounded-[12px] border border-ui-border bg-ui-field p-2 text-ui-text focus-within:border-ui-primary',
        inline && 'min-h-11 box-border items-end rounded-full border-transparent ps-4 pe-3 py-[7px]',
      )}
      onSubmit={handleSubmit}
    >
      {leading}
      {inline ? (
        <textarea
          {...fieldProps}
          rows={1}
          className="box-border min-h-7 max-h-28 min-w-0 flex-1 resize-none border-0 bg-transparent py-[3px] text-inherit inherit-font text-[13px] leading-[22px] outline-none [field-sizing:content] placeholder:text-ui-subtle"
        />
      ) : (
        <input
          {...fieldProps}
          className="min-w-0 flex-1 border-0 bg-transparent p-1.5 text-inherit inherit-font text-[14px] outline-none placeholder:text-ui-subtle"
        />
      )}
      {(!hideEmptySubmit || hasContent || submitting) && (
        <Button
          type="submit"
          size="medium"
          variant={inline ? 'ghost' : 'primary'}
          className={inline ? 'min-h-7 min-w-0 shrink-0 border-transparent px-0 text-[13px] text-ui-primary-dark focus-visible:outline-2' : undefined}
          disabled={disabled || !hasContent}
        >
          {submitting ? <Spinner label={label + ' 등록 중'}>등록</Spinner> : '등록'}
        </Button>
      )}
    </form>
  )
}

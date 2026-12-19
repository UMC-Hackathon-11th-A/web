import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '../../../shared/components/Button'
import { updateOpinion } from '../api/opinionApi'
import type { OpinionItem } from '../types/opinion'

const MAX_LENGTH = 300

export function OpinionEditor({
  opinion, request, onCancel, onSaved,
}: {
  opinion: Pick<OpinionItem, 'opinionId' | 'body'>
  request: typeof fetch
  onCancel: () => void
  onSaved: () => void
}) {
  const [value, setValue] = useState(opinion.body)
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string>()
  const field = useRef<HTMLTextAreaElement>(null)
  const pending = useRef<AbortController | null>(null)
  const canSave = value.trim().length > 0 && value.trim() !== opinion.body && !isPending

  useEffect(() => {
    field.current?.focus()
    return () => pending.current?.abort()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave || pending.current) return

    const controller = new AbortController()
    pending.current = controller
    setIsPending(true)
    setError(undefined)
    try {
      await updateOpinion(opinion.opinionId, value.trim(), request, controller.signal)
      if (!controller.signal.aborted) onSaved()
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error && !(cause instanceof TypeError)
          ? cause.message : '의견을 수정하지 못했어요. 다시 시도해 주세요.')
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setIsPending(false)
    }
  }

  return (
    <div className="grid min-w-0 gap-1">
      <form
        className="flex items-end gap-2 rounded-[20px] border border-transparent bg-ui-field px-4 py-2 text-ui-text focus-within:border-ui-primary"
        onSubmit={(event) => void handleSubmit(event)}
      >
        <textarea
          ref={field}
          aria-label="수정할 의견"
          rows={1}
          maxLength={MAX_LENGTH}
          value={value}
          disabled={isPending}
          className="min-h-7 max-h-28 min-w-0 flex-1 resize-none border-0 bg-transparent py-1.5 text-inherit inherit-font text-[13px] leading-[1.6] outline-none [field-sizing:content]"
          onChange={(event) => {
            setValue(event.currentTarget.value)
            setError(undefined)
          }}
        />
        <Button type="submit" size="medium" variant="ghost" disabled={!canSave}
          className="min-h-7 min-w-0 shrink-0 border-transparent px-0 text-[13px] text-ui-primary-dark focus-visible:outline-2">
          수정
        </Button>
      </form>
      <div className="flex items-start justify-between gap-2 px-3 text-[12px] text-ui-muted">
        {error && <p role="alert" className="m-0 text-ui-danger">{error}</p>}
        <span className="ms-auto" aria-label="수정할 의견 글자 수">{value.length}/{MAX_LENGTH}</span>
        <button type="button" onClick={onCancel} disabled={isPending}
          className="cursor-pointer border-0 bg-transparent p-0 inherit-font text-ui-subtle hover:text-ui-muted focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-50">
          취소
        </button>
      </div>
    </div>
  )
}

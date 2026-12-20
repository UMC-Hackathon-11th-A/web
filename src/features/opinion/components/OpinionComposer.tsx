import { useEffect, useRef, useState } from 'react'
import { CommentInput } from '../../../shared/components/CommentInput'
import { createOpinion } from '../api/opinionApi'

const MAX_LENGTH = 300

export function OpinionComposer({
  trialId,
  request,
  onCreated,
  hideEmptySubmit,
  replyTo,
  onCancelReply,
}: {
  trialId: number
  request: typeof fetch
  onCreated: () => void
  hideEmptySubmit?: boolean
  replyTo?: { opinionId: number; authorNickname: string }
  onCancelReply?: () => void
}) {
  const [value, setValue] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ message: string; failed: boolean }>()
  const pending = useRef<AbortController | null>(null)

  const container = useRef<HTMLDivElement>(null)
  const subject = replyTo ? '답글' : '의견'

  useEffect(() => () => pending.current?.abort(), [])
  useEffect(() => {
    if (replyTo) container.current?.querySelector('textarea')?.focus()
  }, [replyTo])

  async function submit(body: string) {
    if (pending.current || !body || body.length > MAX_LENGTH) return

    const controller = new AbortController()
    pending.current = controller
    setSubmitting(true)
    setResult(undefined)
    try {
      await createOpinion(trialId, body, controller.signal, request, replyTo?.opinionId)
      if (controller.signal.aborted) return

      setValue('')
      setResult({ message: subject + '을 등록했어요.', failed: false })
      onCreated()
    } catch (error) {
      if (controller.signal.aborted) return
      setResult({
        message: error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : subject + '을 등록하지 못했어요. 다시 시도해 주세요.',
        failed: true,
      })
    } finally {
      if (pending.current === controller) pending.current = null
      if (!controller.signal.aborted) setSubmitting(false)
    }
  }

  return (
    <div ref={container} className="grid gap-1">
      {replyTo && (
        <div className="flex items-center justify-between gap-2 px-3 text-[12px] text-ui-muted">
          <span className="min-w-0 truncate">{replyTo.authorNickname}님에게 답글 작성 중</span>
          <button type="button" className="shrink-0 cursor-pointer border-0 bg-transparent p-0 inherit-font text-[12px] text-ui-subtle hover:text-ui-muted focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-50"
            disabled={submitting}
            onClick={onCancelReply}>
            취소
          </button>
        </div>
      )}
      <CommentInput
        value={value}
        onChange={(next) => {
          setValue(next)
          setResult(undefined)
        }}
        onSubmit={(body) => void submit(body)}
        label={subject}
        placeholder={replyTo ? "답글 달기..." : "댓글 달기..."}
        maxLength={MAX_LENGTH}
        submitting={submitting}
        hideEmptySubmit={hideEmptySubmit}
        variant="inline"
      />
      <div className="flex items-start justify-between gap-2 text-[12px] text-ui-muted">
        {result && (
          <p role={result.failed ? 'alert' : 'status'} className={result.failed ? 'm-0 text-ui-danger' : 'm-0'}>
            {result.message}
          </p>
        )}
        <span aria-label="입력한 글자 수" className="ms-auto shrink-0">
          {value.length}/{MAX_LENGTH}
        </span>
      </div>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { CommentInput } from '../../../shared/components/CommentInput'
import { createOpinion } from '../api/opinionApi'

const MAX_LENGTH = 300

export function OpinionComposer({
  trialId,
  request,
  onCreated,
}: {
  trialId: number
  request: typeof fetch
  onCreated: () => void
}) {
  const [value, setValue] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ message: string; failed: boolean }>()
  const pending = useRef<AbortController | null>(null)

  useEffect(() => () => pending.current?.abort(), [])

  async function submit(body: string) {
    if (pending.current || !body || body.length > MAX_LENGTH) return

    const controller = new AbortController()
    pending.current = controller
    setSubmitting(true)
    setResult(undefined)
    try {
      await createOpinion(trialId, body, controller.signal, request)
      if (controller.signal.aborted) return

      setValue('')
      setResult({ message: '의견을 등록했어요.', failed: false })
      onCreated()
    } catch (error) {
      if (controller.signal.aborted) return
      setResult({
        message: error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : '의견을 등록하지 못했어요. 다시 시도해 주세요.',
        failed: true,
      })
    } finally {
      if (pending.current === controller) pending.current = null
      if (!controller.signal.aborted) setSubmitting(false)
    }
  }

  return (
    <div className="grid gap-1">
      <CommentInput
        value={value}
        onChange={(next) => {
          setValue(next)
          setResult(undefined)
        }}
        onSubmit={(body) => void submit(body)}
        placeholder="댓글 달기..."
        maxLength={MAX_LENGTH}
        disabled={submitting}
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

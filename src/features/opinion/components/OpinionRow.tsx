import { useEffect, useId, useRef, useState } from 'react'
import heart from '../../../assets/ui/adeb65b95d0eaea1.svg'
import filledHeart from '../../../assets/ui/47b8dcad370e1361.svg'
import { TitleBadge } from '../../../shared/components/TitleBadge'
import { cn } from '../../../shared/utils/cn'
import { setOpinionLike } from '../api/opinionApi'
import type { OpinionItem } from '../types/opinion'
import { OpinionEditor } from './OpinionEditor'

const absoluteDate = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium',
  timeZone: 'Asia/Seoul',
})

function formatOpinionTime(value: string) {
  // 서버의 LocalDateTime은 오프셋 없이 한국 시각으로 내려온다.
  const date = new Date(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : value + '+09:00')
  if (Number.isNaN(date.getTime())) return undefined

  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60_000))
  if (minutes === 0) return '방금'
  if (minutes < 60) return minutes + '분'
  if (minutes < 1440) return Math.floor(minutes / 60) + '시간'
  if (minutes < 10080) return Math.floor(minutes / 1440) + '일'
  return absoluteDate.format(date)
}

export function OpinionRow({
  opinion,
  optionIndex,
  showReplyLabel = false,
  request,
  onOpinionChanged,
  editingId,
  onEdit,
}: {
  opinion: OpinionItem
  optionIndex: number
  showReplyLabel?: boolean
  request: typeof fetch
  onOpinionChanged: () => void
  editingId?: string
  onEdit: (rowId?: string) => void
}) {
  const rowId = useId()
  const isEditing = editingId === rowId
  const [update, setUpdate] = useState<{
    source: OpinionItem
    data: Pick<OpinionItem, 'liked' | 'likeCount'>
  }>()
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string>()
  const pending = useRef<AbortController | null>(null)
  const { liked, likeCount } = update?.source === opinion ? update.data : opinion

  useEffect(() => () => pending.current?.abort(), [])

  async function handleLike() {
    if (opinion.isMine || pending.current) return
    const controller = new AbortController()
    pending.current = controller
    setIsPending(true)
    setError(undefined)

    try {
      const data = await setOpinionLike(opinion.opinionId, !liked, request, controller.signal)
      if (controller.signal.aborted) return
      setUpdate({ source: opinion, data })
      onOpinionChanged()
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error && !(cause instanceof TypeError)
          ? cause.message : '좋아요를 변경하지 못했어요. 다시 시도해 주세요.')
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setIsPending(false)
    }
  }

  return (
    <article className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 py-3 text-left text-ui-text",
      isEditing && "bg-ui-field")}>
      <div className="grid min-w-0 gap-2">
        <header className="flex flex-wrap items-center gap-1.5">
          <span
            title={opinion.optionLabel}
            className={cn(
              'inline-flex min-h-5 min-w-5 items-center justify-center rounded-[4px] border px-1 text-[12px] leading-none font-bold',
              optionIndex === 0
                ? 'border-ui-primary-tint bg-ui-primary-tint text-ui-text'
                : 'border-ui-disabled bg-white text-ui-text',
            )}
          >
            {optionIndex < 0 ? opinion.optionLabel : String.fromCharCode(65 + optionIndex)}
          </span>
          {showReplyLabel && <span className="text-[11px] text-ui-subtle">답글</span>}
          <strong className="text-[13px]">{opinion.authorNickname}</strong>
          {opinion.featuredTitle && <TitleBadge>{opinion.featuredTitle.name}</TitleBadge>}
          <time className="text-[11px] text-ui-subtle" dateTime={opinion.createdAt}>
            {formatOpinionTime(opinion.createdAt)}
          </time>
          {opinion.isMine && (
            <button type="button" onClick={() => onEdit(rowId)}
              aria-expanded={isEditing}
              className="cursor-pointer border-0 bg-transparent p-0 inherit-font text-[11px] text-ui-subtle hover:text-ui-muted focus-visible:outline-2 focus-visible:outline-offset-2">
              수정
            </button>
          )}
        </header>
        {opinion.isBest && (
          <span className="w-fit rounded-[4px] bg-ui-primary-pale px-1.5 py-0.5 text-[11px] font-bold text-ui-primary-dark">
            베스트 의견
          </span>
        )}
        {isEditing ? (
          <OpinionEditor opinion={opinion} request={request}
            onCancel={() => onEdit()}
            onSaved={() => {
              onEdit()
              onOpinionChanged()
            }} />
        ) : (
          <p className="m-0 text-[13px] leading-[1.6] wrap-anywhere whitespace-pre-wrap">{opinion.body}</p>
        )}
      </div>
      <button type="button"
        className="grid min-w-6 cursor-pointer justify-items-center gap-0.5 border-0 bg-transparent p-0 inherit-font text-[11px] text-ui-subtle focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default"
        aria-label={'공감 ' + likeCount + '개'}
        aria-pressed={liked}
        disabled={opinion.isMine || isPending}
        title={opinion.isMine ? '내 의견에는 좋아요를 누를 수 없어요.' : undefined}
        onClick={() => void handleLike()}>
        <img className="h-6 w-6" src={liked ? filledHeart : heart} alt="" />
        {likeCount}
      </button>
      {error && <p role="alert" className="col-span-2 m-0 mt-1 text-[12px] text-ui-danger">{error}</p>}
    </article>
  )
}

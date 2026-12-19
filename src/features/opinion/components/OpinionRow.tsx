import heart from '../../../assets/ui/adeb65b95d0eaea1.svg'
import filledHeart from '../../../assets/ui/47b8dcad370e1361.svg'
import { TitleBadge } from '../../../shared/components/TitleBadge'
import { cn } from '../../../shared/utils/cn'
import type { OpinionItem } from '../types/opinion'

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
}: {
  opinion: OpinionItem
  optionIndex: number
  showReplyLabel?: boolean
}) {
  return (
    <article className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 py-3 text-left text-ui-text">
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
        </header>
        {opinion.isBest && (
          <span className="w-fit rounded-[4px] bg-ui-primary-pale px-1.5 py-0.5 text-[11px] font-bold text-ui-primary-dark">
            베스트 의견
          </span>
        )}
        <p className="m-0 text-[13px] leading-[1.6] wrap-anywhere whitespace-pre-wrap">{opinion.body}</p>
      </div>
      <span className="grid min-w-6 justify-items-center gap-0.5 text-[11px] text-ui-subtle"
        aria-label={'공감 ' + opinion.likeCount + '개'}>
        <img className="h-6 w-6" src={opinion.liked ? filledHeart : heart} alt="" />
        {opinion.likeCount}
      </span>
    </article>
  )
}

import eye from '../../../assets/ui/9dfb6f2286901d1b.svg'
import opinion from '../../../assets/ui/6b4bc282624b5feb.svg'
import type { TrialSummary } from '../types/trial'

const countFormat = new Intl.NumberFormat('ko-KR')
const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' })
const relativeTimeFormat = new Intl.RelativeTimeFormat('ko-KR', {
  numeric: 'always',
})
const DAY_MS = 86_400_000
const META_ITEM_CLASS = 'inline-flex items-center gap-1'

function formatPostedAt(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / DAY_MS))
  if (days === 0) return '오늘'
  if (days < 7) return relativeTimeFormat.format(-days, 'day')
  return dateFormat.format(date)
}

interface TrialCardProps {
  trial: TrialSummary
  /** 게시판처럼 한 카테고리만 보여주는 화면에서는 카테고리 이름을 숨긴다. */
  showCategory?: boolean
  showAuthor?: boolean
}

/** 재판 목록 한 줄 (Figma Post card). 홈·게시판·검색·내가 쓴 재판에서 함께 쓴다. */
export function TrialCard({ trial, showCategory = true, showAuthor = true }: TrialCardProps) {
  return (
    <a
      className="group grid gap-2 border-b border-ui-soft py-3 text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-primary"
      href={'/trials/' + trial.trialId}
    >
      <div className="grid min-w-0 gap-1">
        <h3 className="m-0 truncate text-[16px] leading-[24px] font-bold text-ui-text group-hover:text-ui-primary-dark">
          {trial.title}
        </h3>
        <p className="m-0 truncate text-[14px] leading-[22px] text-ui-muted">
          {trial.contentPreview}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] leading-[18px] text-ui-subtle">
        {(showCategory || showAuthor) && (
          <span className={META_ITEM_CLASS}>
            {showCategory && (
              <strong className="font-medium text-ui-muted">
                {trial.categoryName}
              </strong>
            )}
            {showCategory && showAuthor && <span aria-hidden="true">·</span>}
            {showAuthor && <span>{trial.authorNickname}</span>}
          </span>
        )}
        <span className={META_ITEM_CLASS}>
          <img className="block flex-none" src={eye} alt="조회" />
          {countFormat.format(trial.viewCount)}
        </span>
        <span className={META_ITEM_CLASS}>
          <img className="block flex-none" src={opinion} alt="의견" />
          {countFormat.format(trial.opinionCount)}
        </span>
        <time className="ms-auto" dateTime={trial.createdAt}>
          {formatPostedAt(trial.createdAt)}
        </time>
      </div>
    </a>
  )
}

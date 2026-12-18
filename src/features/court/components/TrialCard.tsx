import './TrialCard.css'

import eye from '../../../assets/ui/9dfb6f2286901d1b.svg'
import opinion from '../../../assets/ui/6b4bc282624b5feb.svg'
import type { TrialSummary } from '../types'

const countFormat = new Intl.NumberFormat('ko-KR')
const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' })
const relativeTimeFormat = new Intl.RelativeTimeFormat('ko-KR', {
  numeric: 'always',
})
const DAY_MS = 86_400_000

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
}

/** 재판 목록 한 줄 (Figma Post card). 홈·게시판·검색·내가 쓴 재판에서 함께 쓴다. */
export function TrialCard({ trial, showCategory = true }: TrialCardProps) {
  return (
    <a className="trial-card" href={'/trials/' + trial.trialId}>
      <div className="trial-card-content">
        <h3>{trial.title}</h3>
        <p>{trial.contentPreview}</p>
      </div>
      <div className="trial-card-meta">
        <span className="trial-card-author">
          {showCategory && (
            <>
              <strong>{trial.categoryName}</strong>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>{trial.authorNickname}</span>
        </span>
        <span className="trial-card-count">
          <img className="ui-icon" src={eye} alt="조회" />
          {countFormat.format(trial.viewCount)}
        </span>
        <span className="trial-card-count">
          <img className="ui-icon" src={opinion} alt="의견" />
          {countFormat.format(trial.opinionCount)}
        </span>
        <time dateTime={trial.createdAt}>
          {formatPostedAt(trial.createdAt)}
        </time>
      </div>
    </a>
  )
}

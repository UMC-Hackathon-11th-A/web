import './HotTrialCard.css'

import eye from '../../assets/ui/9dfb6f2286901d1b.svg'
import opinion from '../../assets/ui/6b4bc282624b5feb.svg'
import type { HotTrial } from './hotTrials'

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

export function HotTrialCard({ trial }: { trial: HotTrial }) {
  return (
    <a className="hot-trial-card" href={'/trials/' + trial.trialId}>
      <div className="hot-trial-card-content">
        <h3>{trial.title}</h3>
        <p>{trial.contentPreview}</p>
      </div>
      <div className="hot-trial-card-meta">
        <span className="hot-trial-card-author">
          <strong>{trial.categoryName}</strong>
          <span aria-hidden="true">·</span>
          <span>{trial.authorNickname}</span>
        </span>
        <span className="hot-trial-card-count">
          <img className="ui-icon" src={eye} alt="조회" />
          {countFormat.format(trial.viewCount)}
        </span>
        <span className="hot-trial-card-count">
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

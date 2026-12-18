import filledHeart from '../../../assets/ui/47b8dcad370e1361.svg'
import heart from '../../../assets/ui/adeb65b95d0eaea1.svg'
import type { LikedOpinion, MyOpinion } from '../types/mypage'

const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' })
const relativeTimeFormat = new Intl.RelativeTimeFormat('ko-KR', { numeric: 'auto' })

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60_000))
  if (minutes < 60) return relativeTimeFormat.format(-minutes, 'minute')
  if (minutes < 1_440) return relativeTimeFormat.format(-Math.floor(minutes / 60), 'hour')
  if (minutes < 10_080) return relativeTimeFormat.format(-Math.floor(minutes / 1_440), 'day')
  return dateFormat.format(date)
}

export function MyOpinionRow({ opinion }: { opinion: MyOpinion | LikedOpinion }) {
  const liked = 'likedAt' in opinion
  const time = liked ? opinion.likedAt : opinion.createdAt

  return (
    <a
      className="flex items-center gap-4 border-b border-ui-border py-3 text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-primary"
      href={'/trials/' + opinion.trial.trialId}
    >
      <div className="grid min-w-0 flex-1 gap-1">
        <p className="m-0 truncate text-[12px]/[18px] font-bold text-ui-subtle">{opinion.trial.title}</p>
        <div className="flex flex-wrap items-center gap-x-1.5 text-[12px]/[18px]">
          <strong className="text-ui-muted">{liked ? opinion.authorNickname : opinion.optionLabel}</strong>
          <time dateTime={time} className="text-ui-subtle">{formatDate(time)}</time>
        </div>
        <p className="m-0 text-[13px]/[20px] break-words text-ui-text">{opinion.body}</p>
      </div>
      <span className="grid shrink-0 justify-items-center gap-1 text-[12px]/[18px] text-ui-subtle">
        <img className="block" src={liked ? filledHeart : heart} alt="공감" />
        {opinion.likeCount.toLocaleString('ko-KR')}
      </span>
    </a>
  )
}

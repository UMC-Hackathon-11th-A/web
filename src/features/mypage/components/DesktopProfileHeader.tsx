import { TitleBadge } from '../../../shared/components/TitleBadge'
import type { MyProfile, MyStats } from '../types/mypage'
import { getLevelProgress } from '../utils/levelProgress'
import { EditableNickname } from './EditableNickname'

const numberFormat = new Intl.NumberFormat('ko-KR')

export function DesktopProfileHeader({ profile, stats, request }: {
  profile: MyProfile
  stats: MyStats
  request: typeof fetch
}) {
  const { remaining, progress } = getLevelProgress(stats)
  const counts = [
    ['작성 글', stats.trialCount],
    ['댓글', stats.opinionCount],
    ['받은 공감', stats.receivedLikeCount],
  ] as const

  return (
    <div className="mx-auto grid w-full max-w-[536px] grid-cols-[auto_minmax(0,1fr)] items-center gap-x-7">
      <div
        aria-hidden="true"
        className="grid size-22 shrink-0 place-items-center rounded-full bg-ui-primary-pale text-[34px] font-extrabold text-ui-primary-dark"
      >
        {Array.from(profile.nickname.trim())[0]}
      </div>
      <div className="grid min-w-0 gap-3.5">
        <EditableNickname nickname={profile.nickname} request={request} className="text-[24px]/[34px] tracking-[-0.12px]">
          {profile.featuredTitle && <TitleBadge className="rounded-sm px-1.5 py-px text-[12px]/[18px] tracking-normal">{profile.featuredTitle.name}</TitleBadge>}
        </EditableNickname>
        <dl className="m-0 flex flex-wrap gap-x-6 gap-y-2">
          {counts.map(([label, count]) => (
            <div key={label} className="flex items-baseline gap-2">
              <dt className="text-[14px]/[22px] text-ui-muted">{label}</dt>
              <dd className="m-0 text-[18px]/[26px] font-bold text-ui-strong">{numberFormat.format(count)}</dd>
            </div>
          ))}
        </dl>
        <div className="grid max-w-[420px] gap-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[12px]/[18px]">
            <strong className="text-ui-strong">Lv.{stats.level} · {stats.rankName}</strong>
            <span className="text-ui-muted">
              {remaining === null ? '최고 레벨' : '다음 레벨까지 공감 ' + numberFormat.format(remaining) + '개'}
            </span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-ui-soft"
            role="progressbar"
            aria-label="레벨 진행률"
            aria-valuenow={Math.round(progress)}
          >
            <div className="h-full rounded-full bg-ui-primary" style={{ width: progress + '%' }} />
          </div>
        </div>
      </div>
    </div>
  )
}

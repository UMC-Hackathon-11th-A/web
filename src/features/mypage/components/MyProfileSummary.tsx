import { TitleBadge } from '../../../shared/components/TitleBadge'
import type { MyProfile, MyStats } from '../types/mypage'

const countFormat = new Intl.NumberFormat('ko-KR')

export function MyProfileSummary({ profile, stats }: { profile: MyProfile; stats: MyStats }) {
  const { receivedLikeCount, nextLevelMinLikes } = stats
  const progress = nextLevelMinLikes === null
    ? 100
    : Math.min(100, Math.max(0, receivedLikeCount / Math.max(1, nextLevelMinLikes) * 100))

  const activity = [
    ['작성 글', stats.trialCount],
    ['댓글', stats.opinionCount],
    ['받은 공감', receivedLikeCount],
  ] as const

  return (
    <>
      <section aria-label="내 프로필" className="grid gap-2 rounded-[16px] bg-ui-primary-pale p-4">
        <div className="grid justify-items-start gap-1">
          <h1 className="m-0 text-[18px]/[26px] font-bold break-all text-ui-strong">{profile.nickname}</h1>
          {profile.featuredTitle && (
            <TitleBadge className="rounded-full bg-white px-2 py-1 text-[12px]">
              {profile.featuredTitle.name}
            </TitleBadge>
          )}
        </div>
        <p className="m-0 text-[14px]/[22px] font-bold text-ui-strong">
          Lv.{stats.level} · {stats.rankName}
        </p>
        <div
          className="h-2 rounded-full bg-white"
          role="progressbar"
          aria-label="레벨 진행률"
          aria-valuenow={Math.round(progress)}
          aria-valuetext={nextLevelMinLikes === null
            ? '최고 레벨'
            : `받은 공감 ${countFormat.format(receivedLikeCount)}개, 다음 레벨 기준 ${countFormat.format(nextLevelMinLikes)}개`}
        >
          <div className="h-full rounded-full bg-ui-primary" style={{ width: progress + '%' }} />
        </div>
      </section>
      <dl className="m-0 mt-4 grid grid-cols-3 divide-x divide-ui-border text-center">
        {activity.map(([label, count]) => (
          <div className="flex min-w-0 flex-col-reverse" key={label}>
            <dt className="text-[12px] text-ui-subtle">{label}</dt>
            <dd className="m-0 text-[18px]/[26px] font-bold text-ui-strong">{countFormat.format(count)}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

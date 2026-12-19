import { TAB_ROUTES } from '../../../app/routes/routes'
import chevron from '../../../assets/ui/e5677055ee3e519e.svg'
import { AppLink } from '../../../shared/components/AppLink'
import { TitleBadge } from '../../../shared/components/TitleBadge'
import type { MyProfile, MyStats } from '../types/mypage'

const countFormat = new Intl.NumberFormat('ko-KR')

interface MyProfileSummaryProps {
  profile: MyProfile
  stats: MyStats
  variant?: 'my' | 'home'
}

export function MyProfileSummary({ profile, stats, variant = 'my' }: MyProfileSummaryProps) {
  const { receivedLikeCount } = stats
  const nextLevelMinLikes = stats.level >= 50 ? null : stats.nextLevelMinLikes
  const remaining = nextLevelMinLikes === null ? null : Math.max(0, nextLevelMinLikes - receivedLikeCount)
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
          {variant === 'home' ? (
            <h2 className="m-0 text-[18px]/[26px] font-bold break-all">
              <AppLink
                href={TAB_ROUTES.my}
                className="inline-flex items-center gap-1 text-ui-strong no-underline hover:text-ui-primary-dark focus-visible:outline-ui-primary"
                title="마이페이지로 이동"
              >
                {profile.nickname}
                <img src={chevron} className="size-4 shrink-0" alt="" />
              </AppLink>
            </h2>
          ) : (
            <h1 className="m-0 text-[18px]/[26px] font-bold break-all text-ui-strong">{profile.nickname}</h1>
          )}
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
        {variant === 'home' && (
          <p className="m-0 text-[13px]/[20px] text-ui-muted">
            {remaining === null ? '최고 레벨' : (
              <>다음 레벨까지 <strong className="text-ui-primary-dark">공감 {countFormat.format(remaining)}개</strong></>
            )}
          </p>
        )}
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

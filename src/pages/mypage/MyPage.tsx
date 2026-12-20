import { useState } from 'react'
import { MY_ROUTES } from '../../app/routes/routes'
import { LogoutMenuRow } from '../../features/auth/components/LogoutMenuRow'
import { myOverviewResource } from '../../features/mypage/api/myApi'
import { DesktopProfileHeader } from '../../features/mypage/components/DesktopProfileHeader'
import { MyProfileSummary } from '../../features/mypage/components/MyProfileSummary'
import { useFeaturedTitle } from '../../features/mypage/hooks/useFeaturedTitle'
import { authFetch } from '../../shared/api/authFetch'
import { AppLink } from '../../shared/components/AppLink'
import { MenuRow } from '../../shared/components/MenuRow'
import { cn } from '../../shared/utils/cn'
import { navigateTo } from '../../shared/utils/navigation'
import { RetryMessage } from '../../shared/components/StatusMessage'
import { ScreenSkeleton } from '../../shared/components/ScreenSkeleton'
import { useDesktop } from '../../shared/hooks/useDesktop'
import { useTabResource } from '../../shared/hooks/useTabResource'
import { MyActivityPage } from './MyActivityPage'
import { MyTitlesPage } from './MyTitlesPage'

const MENU_GROUPS = [
  {
    title: '커뮤니티',
    links: [
      ['내가 쓴 글', MY_ROUTES.trials],
      ['내가 쓴 댓글', MY_ROUTES.opinions],
      ['내 투표 목록', MY_ROUTES.votes],
      ['좋아요 목록', MY_ROUTES.likedOpinions],
      ['칭호', MY_ROUTES.titles],
    ],
  },
  { title: '설정', links: [['계정', MY_ROUTES.account], ['앱 설정', MY_ROUTES.settings]] },
] as const

const ACTIVITY_TABS = [
  ['trials', '내가 쓴 글'],
  ['opinions', '내가 쓴 댓글'],
  ['votes', '내 투표 목록'],
  ['liked-opinions', '좋아요 목록'],
  ['titles', '칭호'],
] as const

const PROFILE_ACTION_CLASS =
  'box-border inline-flex min-h-9 w-auto items-center justify-center gap-2 rounded-[10px] border border-ui-soft bg-white px-3 text-[12px]/[18px] font-semibold text-ui-text no-underline hover:bg-ui-field focus-visible:outline-ui-primary'

export function MyPage({ request = authFetch }: { request?: typeof fetch }) {
  const { state, retry } = useTabResource(myOverviewResource, request)
  const { title, error } = useFeaturedTitle(request)
  const isDesktop = useDesktop()
  const [activeTab, setActiveTab] = useState<(typeof ACTIVITY_TABS)[number][0]>('trials')

  const profile = state.status === 'loaded' && title
    ? { ...state.data[0], featuredTitle: title }
    : state.status === 'loaded' ? state.data[0] : null
  const overview = (
    <>
      {state.status === 'loading' && <ScreenSkeleton screen="my" />}
      {state.status === 'failed' && <RetryMessage onRetry={retry}>내 정보를 불러오지 못했어요.</RetryMessage>}
      {state.status === 'loaded' && profile && (
        isDesktop
          ? <DesktopProfileHeader profile={profile} stats={state.data[1]} request={request} />
          : <MyProfileSummary profile={profile} stats={state.data[1]} request={request} />
      )}
      {error && <p role="alert" className="mt-3 text-sm text-ui-danger">{error}</p>}
    </>
  )

  if (isDesktop) {
    const isTitlesTab = activeTab === 'titles'

    return (
      <section
        aria-label="마이페이지"
        className={cn(
          'mx-auto max-w-[820px] pt-10 pb-8',
          isTitlesTab && 'box-border flex h-[calc(100dvh-var(--desktop-header-height))] min-h-[492px] flex-col [@media(max-height:730px)]:pt-5 [@media(max-height:730px)]:pb-3',
        )}
      >
        <header className={cn(
          'mx-auto grid w-full gap-6 pb-6',
          isTitlesTab && 'shrink-0 [@media(max-height:730px)]:gap-3 [@media(max-height:730px)]:pb-4',
        )}>
          <div className="mx-auto flex w-full max-w-[660px] flex-wrap justify-end gap-2">
            <AppLink className={PROFILE_ACTION_CLASS} href={MY_ROUTES.account}>계정</AppLink>
            <AppLink className={PROFILE_ACTION_CLASS} href={MY_ROUTES.settings}>앱 설정</AppLink>
            <LogoutMenuRow request={request} showChevron={false} className={PROFILE_ACTION_CLASS} />
          </div>
          {overview}
        </header>
        <nav className="grid shrink-0 grid-cols-5 border-b border-ui-border" aria-label="내 활동">
          {ACTIVITY_TABS.map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              aria-pressed={activeTab === tab}
              className="min-h-12 cursor-pointer border-0 border-b-2 border-transparent bg-white px-2 text-[14px] font-semibold text-ui-muted hover:bg-ui-field focus-visible:outline-ui-primary aria-pressed:border-ui-primary aria-pressed:text-ui-primary-dark"
              onClick={() => setActiveTab(tab)}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className={cn('pt-6', isTitlesTab && 'flex min-h-0 flex-1 flex-col')}>
          {isTitlesTab
            ? <MyTitlesPage request={request} embedded />
            : <MyActivityPage key={activeTab} activity={activeTab} request={request} embedded />}
        </div>
      </section>
    )
  }

  return (
    <section aria-label="마이페이지" className="pt-4 pb-5">
      {overview}
      {MENU_GROUPS.map(({ title, links }) => (
        <section className="mt-6" key={title} aria-label={title}>
          <h2 className="m-0 mb-1.5 text-[12px]/[20px] font-bold text-ui-subtle">{title}</h2>
          {links.map(([label, path]) => (
            <MenuRow key={path} className="min-h-13 cursor-pointer" onClick={() => navigateTo(path)}>{label}</MenuRow>
          ))}
        </section>
      ))}
      <section className="mt-6" aria-label="기타">
        <h2 className="m-0 mb-1.5 text-[12px]/[20px] font-bold text-ui-subtle">기타</h2>
        <LogoutMenuRow request={request} />
      </section>
    </section>
  )
}

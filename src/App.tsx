import { useEffect, useSyncExternalStore } from 'react'
import { refreshEarnedTitles } from './features/mypage/api/myApi'
import { TITLE_EARNED_EVENT } from './shared/utils/titleEarned'
import searchIcon from './assets/ui/c668bc1fd139a67a.svg'
import { AppRoutes } from './app/routes/AppRoutes'
import { DesktopNavigation } from './app/routes/DesktopNavigation'
import { WarmTabData } from './app/routes/WarmTabData'
import {
  getActiveTab,
  hasOwnFrame,
  parseRoute,
  TAB_ROUTES,
  TRIAL_WRITE_PATH,
} from './app/routes/routes'
import { TrialSearchField } from './features/court/components/TrialSearchField'
import { ProfileSidebarCard } from './features/mypage/components/ProfileSidebarCard'
import { authFetch } from './shared/api/authFetch'
import { AppFrame } from './shared/components/AppFrame'
import { AppLink } from './shared/components/AppLink'
import { MobileTopNavigation } from './shared/components/MobileTopNavigation'
import { TitleEarnedToast } from './shared/components/TitleEarnedToast'
import { TopBar } from './shared/components/TopBar'
import type { TopNavTab } from './shared/components/TopNav'
import { useDesktop } from './shared/hooks/useDesktop'
import { cn } from './shared/utils/cn'
import { getLocationSnapshot, navigateTo, subscribeLocation } from './shared/utils/navigation'

const PROFILE_SIDEBAR_LAYOUT = [
  'grid max-w-[1000px] px-8 [--profile-column:clamp(276px,24vw,320px)]',
  '[--feed-gap:clamp(28px,4vw,56px)] gap-x-[var(--feed-gap)]',
  '[--feed-extension:clamp(8px,calc((100vw_-_1112px)/2),56px)]',
  'grid-cols-[calc(100%_-_var(--profile-column)_-_var(--feed-gap)_+_var(--feed-extension))_var(--profile-column)]',
].join(' ')

function App({ request }: { request?: typeof fetch }) {
  const path = useSyncExternalStore(subscribeLocation, getLocationSnapshot)
  const { pathname, search } = new URL(path)
  const route = parseRoute(pathname, search)
  const isDesktop = useDesktop()
  const isMobileEditor = !isDesktop && route.name === 'write'
  const showDesktopMy = isDesktop && route.name === 'my'
  const isTitlesPage = route.name === 'myTitles'
  const showProfileSidebar = isDesktop && (route.name === 'home' || route.name === 'categories')
  const isSearch = route.name === 'search'
  const isShorts = route.name === 'shorts'
  const showWriteButton =
    route.name === 'home' || route.name === 'categories' || route.name === 'board' || isSearch || isShorts
  const warmTab = route.name === 'home' || route.name === 'categories' ||
    route.name === 'shorts' || route.name === 'my' ? route.name : undefined
  const appRequest = request ?? authFetch

  useEffect(() => {
    const refresh = () => refreshEarnedTitles(appRequest)
    window.addEventListener(TITLE_EARNED_EVENT, refresh)
    return () => window.removeEventListener(TITLE_EARNED_EVENT, refresh)
  }, [appRequest])

  if (hasOwnFrame(route)) {
    return <AppRoutes route={route} request={appRequest} />
  }

  function handleTabChange(tab: TopNavTab) {
    navigateTo(TAB_ROUTES[tab])
  }

  return (
    <AppFrame
      className={cn(
        isDesktop && 'pl-[var(--sidebar-width)] [--sidebar-width:80px] [--desktop-header-height:88px]',
        isTitlesPage && 'h-dvh min-h-0 flex-none',
      )}
      bodyClassName={cn(
        isShorts && 'flex max-w-none flex-col overflow-x-clip px-0',
        showProfileSidebar && PROFILE_SIDEBAR_LAYOUT,
        showDesktopMy && 'max-w-[1000px] px-8',
        isTitlesPage && 'flex min-h-0 flex-col',
      )}
      header={isDesktop ? (
        <header className="sticky top-0 z-5 box-border flex h-[var(--desktop-header-height)] shrink-0 items-center justify-center bg-white px-5">
          <div className="w-full max-w-[560px] rounded-[12px] focus-within:ring-2 focus-within:ring-ui-primary-tint">
            <TrialSearchField
              key={isSearch ? route.keyword : route.name}
              initialKeyword={isSearch ? route.keyword : ''}
              autoFocus={isSearch && !route.keyword}
            />
          </div>
        </header>
      ) : !isMobileEditor && (
        <MobileTopNavigation key={pathname} active={getActiveTab(route)} onChange={handleTabChange}>
          <TopBar
            onWrite={showWriteButton ? () => navigateTo(TRIAL_WRITE_PATH) : undefined}
            className={cn('border-b-0', isSearch ? 'gap-1.5 ps-5 pe-2.5' : 'gap-4 px-5')}
          >
            {isSearch ? (
              <TrialSearchField key={route.keyword} initialKeyword={route.keyword} />
            ) : (
              <AppLink
                href="/search"
                className="box-border flex min-h-10 items-center gap-2 rounded-[12px] bg-ui-field px-3.5 text-[16px] font-normal text-ui-subtle no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-primary"
                aria-label="재판 검색"
              >
                <img className="block flex-none" src={searchIcon} alt="" />
                <span className="truncate">검색어를 입력하세요</span>
              </AppLink>
            )}
          </TopBar>
        </MobileTopNavigation>
      )}
      navigation={isDesktop ? <DesktopNavigation route={route} /> : undefined}
    >
      {/* 화면의 API 요청에 로그인 토큰을 붙이고 만료 시 재발급한다 (테스트는 request로 대체) */}
      <AppRoutes route={route} request={appRequest} />
      {showProfileSidebar && <ProfileSidebarCard request={appRequest} />}
      {warmTab && <WarmTabData request={appRequest} activeTab={warmTab} />}
      <TitleEarnedToast />
    </AppFrame>
  )
}

export default App

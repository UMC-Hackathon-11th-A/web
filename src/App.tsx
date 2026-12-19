import { useEffect, useSyncExternalStore } from 'react'
import { refreshEarnedTitles } from './features/mypage/api/myApi'
import { TITLE_EARNED_EVENT } from './shared/utils/titleEarned'
import searchIcon from './assets/ui/c668bc1fd139a67a.svg'
import { AppRoutes } from './app/routes/AppRoutes'
import { WarmTabData } from './app/routes/WarmTabData'
import {
  getActiveTab,
  hasOwnFrame,
  parseRoute,
  TAB_ROUTES,
  TRIAL_WRITE_PATH,
} from './app/routes/routes'
import { TrialSearchField } from './features/court/components/TrialSearchField'
import { WriteFloatingButton } from './features/court/components/WriteFloatingButton'
import { authFetch } from './shared/api/authFetch'
import { AppFrame } from './shared/components/AppFrame'
import { AppLink } from './shared/components/AppLink'
import { StatusBar } from './shared/components/StatusBar'
import { TitleEarnedToast } from './shared/components/TitleEarnedToast'
import { TopBar } from './shared/components/TopBar'
import { TopNav, type TopNavTab } from './shared/components/TopNav'
import { cn } from './shared/utils/cn'
import { getLocationSnapshot, navigateTo, subscribeLocation } from './shared/utils/navigation'

function App({ request }: { request?: typeof fetch }) {
  const path = useSyncExternalStore(subscribeLocation, getLocationSnapshot)
  const { pathname, search } = new URL(path)
  const route = parseRoute(pathname, search)
  const isSearch = route.name === 'search'
  const isShorts = route.name === 'shorts'
  const showWriteButton =
    route.name === 'home' || route.name === 'categories' || route.name === 'board' || isShorts
  const warmTab = route.name === 'home' || route.name === 'categories' ||
    route.name === 'shorts' || route.name === 'my' ? route.name : undefined
  const appRequest = request ?? authFetch

  useEffect(() => {
    const refresh = () => refreshEarnedTitles(appRequest)
    window.addEventListener(TITLE_EARNED_EVENT, refresh)
    return () => window.removeEventListener(TITLE_EARNED_EVENT, refresh)
  }, [appRequest])

  // 로그인·회원가입은 상단 바·탭 없이 화면이 직접 틀을 그린다.
  if (hasOwnFrame(route)) {
    return <AppRoutes route={route} request={appRequest} />
  }

  function handleTabChange(tab: TopNavTab) {
    navigateTo(TAB_ROUTES[tab])
  }

  return (
    <AppFrame
      mobileStatusBar={<StatusBar />}
      bodyClassName={cn(showWriteButton && 'flex flex-col', isShorts && 'px-0')}
      header={
        <TopBar
          className={isSearch ? 'gap-1.5 ps-5 pe-2.5' : 'gap-4 px-5'}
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
              <span>검색어를 입력하세요</span>
            </AppLink>
          )}
        </TopBar>
      }
      navigation={
        <TopNav active={getActiveTab(route)} onChange={handleTabChange} />
      }
    >
      {/* 화면의 API 요청에 로그인 토큰을 붙이고 만료 시 재발급한다 (테스트는 request로 대체) */}
      <AppRoutes route={route} request={appRequest} />
      {warmTab && <WarmTabData request={appRequest} activeTab={warmTab} />}
      <TitleEarnedToast />
      {showWriteButton && (
        <div
          className={cn(
            'pointer-events-none z-10 mt-auto flex shrink-0 justify-end pt-3 pb-[max(16px,env(safe-area-inset-bottom))]',
            isShorts ? 'px-5' : 'sticky bottom-0',
          )}
        >
          <WriteFloatingButton href={TRIAL_WRITE_PATH} />
        </div>
      )}
    </AppFrame>
  )
}

export default App

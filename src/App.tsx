import './App.css'

import searchIcon from './assets/ui/c668bc1fd139a67a.svg'
import { HomePage } from './pages/home/HomePage'
import { ShortsPage } from './pages/shorts/ShortsPage'
import { AppFrame } from './shared/components/AppFrame'
import { StatusBar } from './shared/components/StatusBar'
import { TopBar } from './shared/components/TopBar'
import { TopNav, type TopNavTab } from './shared/components/TopNav'

const TAB_ROUTES: Record<TopNavTab, string> = {
  home: '/',
  categories: '/categories',
  shorts: '/shorts',
  my: '/my',
}

function App({ request }: { request?: typeof fetch }) {
  const pathname = window.location.pathname.replace(/\/$/, '') || '/'
  const activeTab =
    (Object.keys(TAB_ROUTES) as TopNavTab[]).find(
      (tab) => TAB_ROUTES[tab] === pathname,
    ) ?? 'home'
  const isHome = pathname === '/' || pathname === '/home'

  function handleTabChange(tab: TopNavTab) {
    const target = TAB_ROUTES[tab]
    if (target !== pathname) window.location.assign(target)
  }

  return (
    <AppFrame
      mobileStatusBar={<StatusBar />}
      header={
        <div className="app-top-bar">
          <TopBar>
            <a
              href="/search"
              className="app-search-entry"
              aria-label="재판 검색"
            >
              <img className="ui-icon" src={searchIcon} alt="" />
              <span>검색어를 입력하세요</span>
            </a>
          </TopBar>
        </div>
      }
      navigation={<TopNav active={activeTab} onChange={handleTabChange} />}
    >
      {isHome ? (
        <HomePage request={request} />
      ) : activeTab === 'shorts' ? (
        <ShortsPage request={request} />
      ) : (
        <div className="app-missing-page">
          <p>아직 연결되지 않은 화면이에요.</p>
          <a href="/">홈으로 돌아가기</a>
        </div>
      )}
    </AppFrame>
  )
}

export default App

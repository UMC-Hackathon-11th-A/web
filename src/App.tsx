import './App.css'

import searchIcon from './assets/ui/c668bc1fd139a67a.svg'
import { TrialSearchField } from './features/court/components/TrialSearchField'
import { readTrialSort } from './features/court/types'
import { BoardPage } from './pages/category/BoardPage'
import { CategoryPage } from './pages/category/CategoryPage'
import { HomePage } from './pages/home/HomePage'
import { SearchPage } from './pages/search/SearchPage'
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
  const boardMatch = /^\/categories\/(\d+)$/.exec(pathname)
  const boardCategoryId = boardMatch ? Number(boardMatch[1]) : null
  const isSearch = pathname === '/search'
  const searchParams = new URLSearchParams(window.location.search)
  const searchKeyword = (searchParams.get('keyword') ?? '').trim()
  // 검색은 전체 글이 대상이라 어느 탭에도 속하지 않는다 (Figma Top nav Active=None).
  const activeTab: TopNavTab | undefined = isSearch
    ? undefined
    : boardCategoryId !== null
      ? 'categories'
      : ((Object.keys(TAB_ROUTES) as TopNavTab[]).find(
          (tab) => TAB_ROUTES[tab] === pathname,
        ) ?? 'home')
  const isHome = pathname === '/' || pathname === '/home'

  function renderPage() {
    if (isHome) return <HomePage request={request} />
    if (pathname === '/categories') return <CategoryPage request={request} />
    if (boardCategoryId !== null) {
      return <BoardPage categoryId={boardCategoryId} request={request} />
    }
    if (pathname === '/shorts') return <ShortsPage request={request} />
    if (isSearch) {
      return (
        <SearchPage
          keyword={searchKeyword}
          initialSort={readTrialSort(searchParams.get('sort'))}
          request={request}
        />
      )
    }
    return (
      <div className="app-missing-page">
        <p>아직 연결되지 않은 화면이에요.</p>
        <a href="/">홈으로 돌아가기</a>
      </div>
    )
  }

  function handleTabChange(tab: TopNavTab) {
    const target = TAB_ROUTES[tab]
    if (target !== pathname) window.location.assign(target)
  }

  return (
    <AppFrame
      mobileStatusBar={<StatusBar />}
      header={
        <div className="app-top-bar" data-search={isSearch || undefined}>
          <TopBar
            onWrite={
              boardCategoryId !== null
                ? () => window.location.assign('/write')
                : undefined
            }
          >
            {isSearch ? (
              <TrialSearchField initialKeyword={searchKeyword} />
            ) : (
              <a
                href="/search"
                className="app-search-entry"
                aria-label="재판 검색"
              >
                <img className="ui-icon" src={searchIcon} alt="" />
                <span>검색어를 입력하세요</span>
              </a>
            )}
          </TopBar>
        </div>
      }
      navigation={<TopNav active={activeTab} onChange={handleTabChange} />}
    >
      {renderPage()}
    </AppFrame>
  )
}

export default App

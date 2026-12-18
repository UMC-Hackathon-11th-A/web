import type { TopNavTab } from '../../shared/components/TopNav'

export const TAB_ROUTES: Record<TopNavTab, string> = {
  home: '/',
  categories: '/categories',
  shorts: '/shorts',
  my: '/my',
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'categories' }
  | { name: 'board'; categoryId: number }
  | { name: 'shorts' }
  | { name: 'search'; keyword: string; sort: string | null }
  | { name: 'login' }
  | { name: 'signup' }
  | { name: 'settings' }
  | { name: 'missing' }

/** 주소를 화면 이름과 주소에 담긴 값으로 바꾼다. 새 화면은 여기에 추가한다. */
export function parseRoute(pathname: string, search: string): AppRoute {
  const path = pathname.replace(/\/$/, '') || '/'
  const params = new URLSearchParams(search)
  const boardMatch = /^\/categories\/(\d+)$/.exec(path)

  if (path === '/' || path === '/home') return { name: 'home' }
  if (path === '/categories') return { name: 'categories' }
  if (boardMatch) return { name: 'board', categoryId: Number(boardMatch[1]) }
  if (path === '/shorts') return { name: 'shorts' }
  if (path === '/login') return { name: 'login' }
  if (path === '/signup') return { name: 'signup' }
  if (path === '/settings') return { name: 'settings' }
  if (path === '/search') {
    return {
      name: 'search',
      keyword: (params.get('keyword') ?? '').trim(),
      sort: params.get('sort'),
    }
  }
  return { name: 'missing' }
}

/** 화면이 속한 상단 탭. 검색처럼 어느 탭에도 속하지 않으면 undefined (Figma Top nav Active=None). */
export function getActiveTab(route: AppRoute): TopNavTab | undefined {
  if (route.name === 'search') return undefined
  if (route.name === 'board') return 'categories'
  if (route.name === 'categories') return 'categories'
  if (route.name === 'shorts') return 'shorts'
  if (route.name === 'settings') return 'my'
  return 'home'
}

/** 상단 바·탭 없이 자기 화면 틀(AppFrame)을 직접 그리는 화면. 로그인·회원가입이 해당한다. */
export function hasOwnFrame(route: AppRoute) {
  return route.name === 'login' || route.name === 'signup'
}

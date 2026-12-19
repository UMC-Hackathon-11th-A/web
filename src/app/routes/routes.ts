import type { TopNavTab } from '../../shared/components/TopNav'
import type { MyActivity } from '../../features/mypage/types/mypage'

export const TAB_ROUTES: Record<TopNavTab, string> = {
  home: '/',
  categories: '/categories',
  shorts: '/shorts',
  my: '/my',
}

export const MY_ROUTES = {
  trials: '/my/trials',
  opinions: '/my/opinions',
  likedOpinions: '/my/liked-opinions',
  votes: '/my/votes',
  titles: '/my/titles',
  account: '/my/account',
  profileEdit: '/my/account/profile',
  settings: '/settings',
} as const

export const TRIAL_WRITE_PATH = '/write'

export type AppRoute =
  | { name: 'home' }
  | { name: 'categories' }
  | { name: 'board'; categoryId: number }
  | { name: 'trialDetail'; trialId: number }
  | { name: 'shorts' }
  | { name: 'my' }
  | { name: 'myActivity'; activity: MyActivity }
  | { name: 'myTitles' }
  | { name: 'myAccount' }
  | { name: 'profileEdit' }
  | { name: 'search'; keyword: string; sort: string | null }
  | { name: 'login' }
  | { name: 'signup' }
  | { name: 'write' }
  | { name: 'settings' }
  | { name: 'missing' }

/** 주소를 화면 이름과 주소에 담긴 값으로 바꾼다. 새 화면은 여기에 추가한다. */
export function parseRoute(pathname: string, search: string): AppRoute {
  const path = pathname.replace(/\/$/, '') || '/'
  const params = new URLSearchParams(search)
  const boardMatch = /^\/categories\/(\d+)$/.exec(path)
  const trialMatch = /^\/trials\/([1-9]\d*)$/.exec(path)

  if (path === '/' || path === '/home') return { name: 'home' }
  if (path === '/categories') return { name: 'categories' }
  if (boardMatch) return { name: 'board', categoryId: Number(boardMatch[1]) }
  if (trialMatch) return { name: 'trialDetail', trialId: Number(trialMatch[1]) }
  if (path === '/shorts') return { name: 'shorts' }
  if (path === TAB_ROUTES.my) return { name: 'my' }
  if (path === MY_ROUTES.trials) return { name: 'myActivity', activity: 'trials' }
  if (path === MY_ROUTES.opinions) return { name: 'myActivity', activity: 'opinions' }
  if (path === MY_ROUTES.likedOpinions) return { name: 'myActivity', activity: 'liked-opinions' }
  if (path === MY_ROUTES.votes) return { name: 'myActivity', activity: 'votes' }
  if (path === MY_ROUTES.titles) return { name: 'myTitles' }
  if (path === MY_ROUTES.account) return { name: 'myAccount' }
  if (path === MY_ROUTES.profileEdit) return { name: 'profileEdit' }
  if (path === '/login') return { name: 'login' }
  if (path === '/signup') return { name: 'signup' }
  if (path === TRIAL_WRITE_PATH) return { name: 'write' }
  if (path === MY_ROUTES.settings) return { name: 'settings' }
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
  if (route.name === 'board' || route.name === 'trialDetail') return 'categories'
  if (route.name === 'categories') return 'categories'
  if (route.name === 'shorts') return 'shorts'
  if (
    route.name === 'my' ||
    route.name === 'myActivity' ||
    route.name === 'myTitles' ||
    route.name === 'myAccount' ||
    route.name === 'profileEdit' ||
    route.name === 'settings'
  ) return 'my'
  return 'home'
}

/** 인증 화면은 상단 바와 메뉴 없이 전용 틀을 사용한다. */
export function hasOwnFrame(route: AppRoute) {
  return route.name === 'login' || route.name === 'signup'
}

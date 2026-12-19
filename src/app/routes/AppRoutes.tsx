import { TrialDetailSkeleton } from '../../features/court/components/TrialDetailSkeleton'
import { readTrialSort } from '../../features/court/types/trial'
import { OpinionArea } from '../../features/opinion/components/OpinionArea'
import { LoginPage } from '../../pages/auth/LoginPage'
import { SignupPage } from '../../pages/auth/SignupPage'
import { BoardPage } from '../../pages/category/BoardPage'
import { CategoryPage } from '../../pages/category/CategoryPage'
import { HomePage } from '../../pages/home/HomePage'
import { AccountPage, ProfileEditPage } from '../../pages/mypage/AccountPage'
import { MyActivityPage } from '../../pages/mypage/MyActivityPage'
import { MyPage } from '../../pages/mypage/MyPage'
import { MyTitlesPage } from '../../pages/mypage/MyTitlesPage'
import { SearchPage } from '../../pages/search/SearchPage'
import { AppSettingsPage } from '../../pages/settings/AppSettingsPage'
import { ShortsPage } from '../../pages/shorts/ShortsPage'
import { WritePage } from '../../pages/write/WritePage'
import { TrialDetailPage } from '../../pages/trial/TrialDetailPage'
import { RequireAuth } from '../../shared/components/RequireAuth'
import { ScreenSkeleton } from '../../shared/components/ScreenSkeleton'
import type { AppRoute } from './routes'

interface AppRoutesProps {
  route: AppRoute
  request?: typeof fetch
}

/** 주소에 맞는 화면을 보여 준다. */
export function AppRoutes({ route, request }: AppRoutesProps) {
  switch (route.name) {
    case 'home':
      return <HomePage request={request} />
    case 'categories':
      return <CategoryPage request={request} />
    case 'board':
      return <BoardPage key={route.categoryId} categoryId={route.categoryId} request={request} />
    case 'trialDetail':
      return (
        <RequireAuth fallback={<TrialDetailSkeleton />}>
          <TrialDetailPage
            key={route.trialId}
            trialId={route.trialId}
            request={request}
            renderOpinions={(context) => (
              <OpinionArea {...context} request={request} />
            )}
          />
        </RequireAuth>
      )
    case 'shorts':
      return (
        <RequireAuth fallback={<ScreenSkeleton screen="shorts" />}>
          <ShortsPage request={request} />
        </RequireAuth>
      )
    case 'write':
      return <WritePage request={request} />
    case 'search':
      return (
        <SearchPage
          key={route.keyword}
          keyword={route.keyword}
          initialSort={readTrialSort(route.sort)}
          request={request}
        />
      )
    case 'my':
      return (
        <RequireAuth fallback={<div className="pt-4"><ScreenSkeleton screen="my" /></div>}>
          <MyPage request={request} />
        </RequireAuth>
      )
    case 'myActivity':
      return (
        <RequireAuth>
          <MyActivityPage key={route.activity} activity={route.activity} request={request} />
        </RequireAuth>
      )
    case 'myTitles':
      return (
        <RequireAuth>
          <MyTitlesPage request={request} />
        </RequireAuth>
      )
    case 'myAccount':
      return (
        <RequireAuth>
          <AccountPage request={request} />
        </RequireAuth>
      )
    case 'profileEdit':
      return <RequireAuth><ProfileEditPage request={request} /></RequireAuth>
    case 'login':
      return <LoginPage request={request} />
    case 'signup':
      return <SignupPage request={request} />
    case 'settings':
      return <AppSettingsPage request={request} />
    case 'missing':
      return (
        <div className="grid gap-2 py-6">
          <p>아직 연결되지 않은 화면이에요.</p>
          <a
            className="justify-self-start text-ui-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-primary"
            href="/"
          >
            홈으로 돌아가기
          </a>
        </div>
      )
  }
}

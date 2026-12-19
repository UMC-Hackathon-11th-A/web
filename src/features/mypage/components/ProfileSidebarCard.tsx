import { RetryMessage } from '../../../shared/components/StatusMessage'
import { ScreenSkeleton } from '../../../shared/components/ScreenSkeleton'
import { useAuth } from '../../../shared/hooks/useAuth'
import { useTabResource } from '../../../shared/hooks/useTabResource'
import { myOverviewResource } from '../api/myApi'
import { useFeaturedTitle } from '../hooks/useFeaturedTitle'
import { MyProfileSummary } from './MyProfileSummary'

export function ProfileSidebarCard({ request }: { request: typeof fetch }) {
  const { status, isAuthenticated } = useAuth()
  const { state, retry } = useTabResource(myOverviewResource, request, isAuthenticated)
  const { title, error } = useFeaturedTitle(request)

  if (status === 'guest') return null

  return (
    <aside
      aria-label="내 정보"
      className="sticky top-[calc(var(--desktop-header-height,0px)+24px)] mt-6 box-border w-[calc(100%+16px)] min-w-0 self-start rounded-[20px] border border-ui-border bg-white p-4 min-[1200px]:w-[calc(100%+32px)]"
    >
      {status === 'checking' || state.status === 'loading' ? (
        <ScreenSkeleton screen="my" />
      ) : state.status === 'failed' ? (
        <RetryMessage onRetry={retry}>내 정보를 불러오지 못했어요.</RetryMessage>
      ) : (
        <MyProfileSummary
          variant="home"
          profile={title ? { ...state.data[0], featuredTitle: title } : state.data[0]}
          stats={state.data[1]}
        />
      )}
      {error && <p role="alert" className="mt-3 text-sm text-ui-danger">{error}</p>}
    </aside>
  )
}

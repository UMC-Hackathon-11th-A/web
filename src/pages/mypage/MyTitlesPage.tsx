import { useCallback } from 'react'
import { TAB_ROUTES } from '../../app/routes/routes'
import { getMyTitles, titlesCache } from '../../features/mypage/api/myApi'
import { MyTitleList } from '../../features/mypage/components/MyTitleList'
import { useFeaturedTitle } from '../../features/mypage/hooks/useFeaturedTitle'
import { useMyData } from '../../features/mypage/hooks/useMyData'
import { authFetch } from '../../shared/api/authFetch'
import { PageHeader } from '../../shared/components/PageHeader'
import { navigateTo } from '../../shared/utils/navigation'
import { RetryMessage } from '../../shared/components/StatusMessage'
import { ScreenSkeleton } from '../../shared/components/ScreenSkeleton'

export function MyTitlesPage({ request = authFetch }: { request?: typeof fetch }) {
  const load = useCallback((signal: AbortSignal) => getMyTitles(signal, request), [request])
  const { state, retry } = useMyData(load, { key: 'titles', request, cache: titlesCache })
  const { title, select, error } = useFeaturedTitle(request)

  return (
    <section className="pb-5" aria-label="칭호">
      <PageHeader title="칭호" onBack={() => navigateTo(TAB_ROUTES.my)} />
      {state.status === 'loading' && <ScreenSkeleton screen="feed" label="칭호 불러오는 중" />}
      {state.status === 'failed' && <RetryMessage onRetry={retry}>칭호를 불러오지 못했어요.</RetryMessage>}
      {error && <p role="alert" className="mt-3 text-sm text-ui-danger">{error}</p>}
      {state.status === 'loaded' && (
        <MyTitleList
          data={{ ...state.data, featuredTitleId: title?.titleId ?? state.data.featuredTitleId }}
          onSelect={select}
        />
      )}
    </section>
  )
}

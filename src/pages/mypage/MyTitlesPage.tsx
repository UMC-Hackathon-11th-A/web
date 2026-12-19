import { useCallback } from 'react'
import { TAB_ROUTES } from '../../app/routes/routes'
import { getMyTitles } from '../../features/mypage/api/myApi'
import { MyTitleList } from '../../features/mypage/components/MyTitleList'
import { useMyData } from '../../features/mypage/hooks/useMyData'
import { authFetch } from '../../shared/api/authFetch'
import { createSessionCache } from '../../shared/api/sessionCache'
import { PageHeader } from '../../shared/components/PageHeader'
import { navigateTo } from '../../shared/utils/navigation'
import { RetryMessage } from '../../shared/components/StatusMessage'
import { ScreenSkeleton } from '../../shared/components/ScreenSkeleton'

const titlesCache = createSessionCache<string, Awaited<ReturnType<typeof getMyTitles>>>()

export function MyTitlesPage({ request = authFetch }: { request?: typeof fetch }) {
  const load = useCallback((signal: AbortSignal) => getMyTitles(signal, request), [request])
  const { state, retry } = useMyData(load, { key: 'titles', request, cache: titlesCache })

  return (
    <section className="pb-5" aria-label="칭호">
      <PageHeader title="칭호" onBack={() => navigateTo(TAB_ROUTES.my)} />
      {state.status === 'loading' && <ScreenSkeleton screen="feed" label="칭호 불러오는 중" />}
      {state.status === 'failed' && <RetryMessage onRetry={retry}>칭호를 불러오지 못했어요.</RetryMessage>}
      {state.status === 'loaded' && <MyTitleList data={state.data} />}
    </section>
  )
}

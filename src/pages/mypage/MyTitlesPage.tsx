import { useCallback, useState } from 'react'
import { TAB_ROUTES } from '../../app/routes/routes'
import { getMyTitles, titlesCache, updateFeaturedTitle } from '../../features/mypage/api/myApi'
import { MyTitleList } from '../../features/mypage/components/MyTitleList'
import { useMyData } from '../../features/mypage/hooks/useMyData'
import { authFetch } from '../../shared/api/authFetch'
import { PageHeader } from '../../shared/components/PageHeader'
import { navigateTo } from '../../shared/utils/navigation'
import { RetryMessage } from '../../shared/components/StatusMessage'
import { ScreenSkeleton } from '../../shared/components/ScreenSkeleton'

export function MyTitlesPage({ request = authFetch }: { request?: typeof fetch }) {
  const load = useCallback((signal: AbortSignal) => getMyTitles(signal, request), [request])
  const { state, retry } = useMyData(load, { key: 'titles', request, cache: titlesCache })
  const [savingId, setSavingId] = useState<number>()
  const [selectedId, setSelectedId] = useState<number>()
  const [message, setMessage] = useState('')

  async function selectTitle(titleId: number) {
    if (savingId !== undefined) return
    setSavingId(titleId)
    setMessage('')
    try {
      await updateFeaturedTitle(titleId, request)
      setSelectedId(titleId)
      setMessage('대표 칭호를 변경했어요.')
      retry()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '대표 칭호를 변경하지 못했어요.')
    } finally {
      setSavingId(undefined)
    }
  }

  return (
    <section className="pb-5" aria-label="칭호">
      <PageHeader title="칭호" onBack={() => navigateTo(TAB_ROUTES.my)} />
      {state.status === 'loading' && <ScreenSkeleton screen="feed" label="칭호 불러오는 중" />}
      {state.status === 'failed' && <RetryMessage onRetry={retry}>칭호를 불러오지 못했어요.</RetryMessage>}
      {message && <p role="status" className="mt-3 text-sm text-ui-muted">{message}</p>}
      {state.status === 'loaded' && (
        <MyTitleList
          data={{ ...state.data, featuredTitleId: selectedId ?? state.data.featuredTitleId }}
          savingId={savingId}
          onSelect={selectTitle}
        />
      )}
    </section>
  )
}

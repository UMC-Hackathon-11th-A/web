import { useCallback, useState } from 'react'
import { searchTrials } from '../../features/court/api/courtApi'
import { TrialList } from '../../features/court/components/TrialList'
import { TrialListHeader } from '../../features/court/components/TrialListHeader'
import { useTrialPages } from '../../features/court/hooks/useTrialPages'
import type { TrialSort } from '../../features/court/types/trial'

const countFormat = new Intl.NumberFormat('ko-KR')

interface SearchPageProps {
  keyword: string
  initialSort: TrialSort
  request?: typeof fetch
}

/** P-111-2·3 검색. 검색어가 없으면 입력만 기다리고, 있으면 전체 재판에서 제목을 찾는다. */
export function SearchPage({ keyword, initialSort, request }: SearchPageProps) {
  if (!keyword) return <section className="pb-2" aria-label="검색" />

  return (
    <SearchResults
      keyword={keyword}
      initialSort={initialSort}
      request={request}
    />
  )
}

function SearchResults({ keyword, initialSort, request }: SearchPageProps) {
  const [sort, setSort] = useState<TrialSort>(initialSort)

  // 검색어나 정렬이 바뀌면 첫 페이지부터 다시 읽는다.
  const loadPage = useCallback(
    (page: number, signal: AbortSignal) =>
      searchTrials({ keyword, sort, page }, signal, request),
    [keyword, sort, request],
  )
  const cacheKey = JSON.stringify(['search', keyword, sort])
  const { state, sentinelRef, retry, retryMore } = useTrialPages(cacheKey, loadPage, request)

  // 새로고침·뒤로 가기 후에도 같은 정렬이 보이도록 주소에 남긴다.
  function handleSortChange(next: TrialSort) {
    setSort(next)
    const query = new URLSearchParams({ keyword, sort: next })
    window.history.replaceState(null, '', '/search?' + query.toString())
  }

  const isEmpty = state.status === 'loaded' && state.trials.length === 0

  return (
    <section className="pb-2" aria-label="검색 결과">
      {!isEmpty && (
        <TrialListHeader
          title={
            '검색 결과 ' +
            (state.status === 'loaded'
              ? countFormat.format(state.totalElements) + '개'
              : '')
          }
          sort={sort}
          onSortChange={handleSortChange}
        />
      )}
      <TrialList
        state={state}
        sentinelRef={sentinelRef}
        onRetry={retry}
        onRetryMore={retryMore}
        empty={
          <p
            role="status"
            className="m-0 grid min-h-[calc(100svh-160px)] place-items-center text-center text-[14px] leading-[22px] text-ui-subtle"
          >
            &apos;{keyword}&apos; 검색 결과가 없어요
          </p>
        }
      />
    </section>
  )
}

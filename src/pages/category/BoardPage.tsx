import '../../features/court/court.css'
import './BoardPage.css'

import { useCallback, useEffect, useState } from 'react'
import {
  getCategories,
  getCategoryTrials,
} from '../../features/court/api/courtApi'
import { TrialList } from '../../features/court/components/TrialList'
import { useTrialPages } from '../../features/court/hooks/useTrialPages'
import { TRIAL_SORT_OPTIONS, type TrialSort } from '../../features/court/types'
import { Sort } from '../../shared/components/Sort'

interface BoardPageProps {
  categoryId: number
  request?: typeof fetch
}

/** P-111 게시판 상세 (카테고리별 재판 목록) */
export function BoardPage({ categoryId, request }: BoardPageProps) {
  const [categoryName, setCategoryName] = useState('')
  const [sort, setSort] = useState<TrialSort>('popular')

  useEffect(() => {
    const controller = new AbortController()

    getCategories(controller.signal, request)
      .then((result) => {
        if (controller.signal.aborted || result.status !== 'loaded') return
        const category = result.data.find(
          (item) => item.categoryId === categoryId,
        )
        setCategoryName(category?.name ?? '')
      })
      .catch(() => {})

    return () => controller.abort()
  }, [categoryId, request])

  // 카테고리나 정렬이 바뀌면 첫 페이지부터 다시 읽는다.
  const loadPage = useCallback(
    (page: number, signal: AbortSignal) =>
      getCategoryTrials({ categoryId, sort, page }, signal, request),
    [categoryId, sort, request],
  )
  const { state, sentinelRef, retry, retryMore } = useTrialPages(loadPage)

  return (
    <section className="board-page" aria-label={categoryName || '게시판'}>
      <div className="trial-list-header">
        <h2>{categoryName}</h2>
        <Sort options={TRIAL_SORT_OPTIONS} value={sort} onChange={setSort} />
      </div>
      <TrialList
        state={state}
        sentinelRef={sentinelRef}
        onRetry={retry}
        onRetryMore={retryMore}
        showCategory={false}
        notFound="없는 카테고리예요."
        empty={
          <p role="status" className="court-status">
            아직 올라온 재판이 없어요.
          </p>
        }
      />
    </section>
  )
}

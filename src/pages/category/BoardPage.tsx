import { useCallback, useEffect, useState } from 'react'
import { readCategoryName, rememberCategoryName } from '../../features/court/api/categoryNames'
import { getCategoryTrials } from '../../features/court/api/courtApi'
import { StatusMessage } from '../../shared/components/StatusMessage'
import { TrialList } from '../../features/court/components/TrialList'
import { TrialListHeader } from '../../features/court/components/TrialListHeader'
import { useCategories } from '../../features/court/hooks/useCategories'
import { useTrialPages } from '../../features/court/hooks/useTrialPages'
import type { TrialSort } from '../../features/court/types/trial'

interface BoardPageProps {
  categoryId: number
  request?: typeof fetch
}

/** P-111 게시판 상세 (카테고리별 재판 목록) */
export function BoardPage({ categoryId, request }: BoardPageProps) {
  const [sort, setSort] = useState<TrialSort>('popular')
  const [rememberedName] = useState(() => readCategoryName(categoryId))

  // 카테고리나 정렬이 바뀌면 첫 페이지부터 다시 읽는다.
  const loadPage = useCallback(
    (page: number, signal: AbortSignal) =>
      getCategoryTrials({ categoryId, sort, page }, signal, request),
    [categoryId, sort, request],
  )
  const cacheKey = JSON.stringify(['board', categoryId, sort])
  const { state, sentinelRef, retry, retryMore } = useTrialPages(cacheKey, loadPage, request)
  const nameFromTrials = state.status === 'loaded' ? state.trials[0]?.categoryName : undefined
  const needsCategoryName = state.status === 'loaded' && !nameFromTrials && !rememberedName
  const { state: categories } = useCategories(request, needsCategoryName)
  const nameFromCategories = categories.status === 'loaded'
    ? categories.data.find((item) => item.categoryId === categoryId)?.name
    : undefined
  const knownName = nameFromTrials || nameFromCategories || rememberedName
  const titleLoading = !knownName && (state.status === 'loading' ||
    (needsCategoryName && categories.status === 'loading'))
  const categoryName = knownName || '게시판'

  useEffect(() => {
    if (nameFromTrials) rememberCategoryName(categoryId, nameFromTrials)
  }, [categoryId, nameFromTrials])

  return (
    <section className="pb-2" aria-label={categoryName}>
      <TrialListHeader title={categoryName} titleLoading={titleLoading} sort={sort} onSortChange={setSort} />
      <TrialList
        state={state}
        sentinelRef={sentinelRef}
        onRetry={retry}
        onRetryMore={retryMore}
        showCategory={false}
        notFound="없는 카테고리예요."
        empty={<StatusMessage>아직 올라온 재판이 없어요.</StatusMessage>}
      />
    </section>
  )
}

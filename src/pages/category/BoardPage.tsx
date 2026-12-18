import './CategoryPage.css'
import './BoardPage.css'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  getCategories,
  getCategoryTrials,
} from '../../features/court/api/courtApi'
import { TrialCard } from '../../features/court/components/TrialCard'
import {
  TRIAL_SORT_OPTIONS,
  type TrialSort,
  type TrialSummary,
} from '../../features/court/types'
import { Button } from '../../shared/components/Button'
import { Sort } from '../../shared/components/Sort'

type BoardState =
  | { status: 'loading' | 'unauthorized' | 'notFound' | 'failed' }
  | {
      status: 'loaded'
      trials: TrialSummary[]
      page: number
      hasNext: boolean
      isLoadingMore: boolean
      hasMoreError: boolean
    }

/** 이미 받은 재판을 빼고 붙인다. 페이지 사이에 순위가 바뀌어도 같은 카드가 두 번 보이지 않게 한다. */
function appendTrials(current: TrialSummary[], next: TrialSummary[]) {
  const ids = new Set(current.map((trial) => trial.trialId))
  return current.concat(next.filter((trial) => !ids.has(trial.trialId)))
}

interface BoardPageProps {
  categoryId: number
  request?: typeof fetch
}

/** P-111 게시판 상세 (카테고리별 재판 목록) */
export function BoardPage({ categoryId, request }: BoardPageProps) {
  const [categoryName, setCategoryName] = useState('')
  const [sort, setSort] = useState<TrialSort>('popular')
  const [state, setState] = useState<BoardState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const sentinelRef = useRef<HTMLDivElement>(null)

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
  useEffect(() => {
    const controller = new AbortController()

    getCategoryTrials({ categoryId, sort, page: 0 }, controller.signal, request)
      .then((result) => {
        if (controller.signal.aborted) return
        if (result.status !== 'loaded') {
          setState({ status: result.status })
          return
        }
        setState({
          status: 'loaded',
          trials: result.data.content,
          page: result.data.page,
          hasNext: result.data.hasNext,
          isLoadingMore: false,
          hasMoreError: false,
        })
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'failed' })
      })

    return () => controller.abort()
  }, [categoryId, sort, attempt, request])

  const canLoadMore =
    state.status === 'loaded' &&
    state.hasNext &&
    !state.isLoadingMore &&
    !state.hasMoreError
  const nextPage = state.status === 'loaded' ? state.page + 1 : 0

  const loadMore = useCallback(() => {
    if (!canLoadMore) return
    setState((previous) =>
      previous.status === 'loaded'
        ? { ...previous, isLoadingMore: true, hasMoreError: false }
        : previous,
    )

    getCategoryTrials(
      { categoryId, sort, page: nextPage },
      new AbortController().signal,
      request,
    )
      .then((result) => {
        setState((previous) => {
          if (previous.status !== 'loaded') return previous
          if (result.status !== 'loaded') {
            return { ...previous, isLoadingMore: false, hasMoreError: true }
          }
          return {
            ...previous,
            trials: appendTrials(previous.trials, result.data.content),
            page: result.data.page,
            hasNext: result.data.hasNext,
            isLoadingMore: false,
          }
        })
      })
      .catch(() => {
        setState((previous) =>
          previous.status === 'loaded'
            ? { ...previous, isLoadingMore: false, hasMoreError: true }
            : previous,
        )
      })
  }, [canLoadMore, categoryId, sort, nextPage, request])

  // 목록 끝이 화면에 보이면 다음 페이지를 읽는다.
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !canLoadMore) return

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) loadMore()
    })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [canLoadMore, loadMore])

  function handleSortChange(next: TrialSort) {
    if (next === sort) return
    setState({ status: 'loading' })
    setSort(next)
  }

  function handleRetry() {
    setState({ status: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  function handleRetryMore() {
    setState((previous) =>
      previous.status === 'loaded'
        ? { ...previous, hasMoreError: false }
        : previous,
    )
  }

  return (
    <section className="board-page" aria-label={categoryName || '게시판'}>
      <div className="board-page-header">
        <h2>{categoryName}</h2>
        <Sort
          options={TRIAL_SORT_OPTIONS}
          value={sort}
          onChange={handleSortChange}
        />
      </div>
      {state.status === 'loading' && (
        <p role="status" className="court-status">
          재판을 불러오는 중이에요.
        </p>
      )}
      {state.status === 'unauthorized' && (
        <p role="status" className="court-status">
          재판을 보려면 로그인해 주세요.
        </p>
      )}
      {state.status === 'notFound' && (
        <p role="status" className="court-status">
          없는 카테고리예요.
        </p>
      )}
      {state.status === 'failed' && (
        <div className="court-error">
          <p role="status" className="court-status">
            재판을 불러오지 못했어요.
          </p>
          <Button variant="secondary" size="medium" onClick={handleRetry}>
            다시 시도
          </Button>
        </div>
      )}
      {state.status === 'loaded' &&
        (state.trials.length === 0 ? (
          <p role="status" className="court-status">
            아직 올라온 재판이 없어요.
          </p>
        ) : (
          <>
            <ul className="board-page-list">
              {state.trials.map((trial) => (
                <li key={trial.trialId}>
                  <TrialCard trial={trial} showCategory={false} />
                </li>
              ))}
            </ul>
            {state.isLoadingMore && (
              <p role="status" className="court-status">
                더 불러오는 중이에요.
              </p>
            )}
            {state.hasMoreError && (
              <div className="court-error">
                <p role="status" className="court-status">
                  다음 재판을 불러오지 못했어요.
                </p>
                <Button
                  variant="secondary"
                  size="medium"
                  onClick={handleRetryMore}
                >
                  다시 시도
                </Button>
              </div>
            )}
            <div ref={sentinelRef} className="board-page-sentinel" />
          </>
        ))}
    </section>
  )
}

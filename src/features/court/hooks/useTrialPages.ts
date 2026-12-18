import { useCallback, useEffect, useRef, useState } from 'react'
import type { ApiResult } from '../api/courtApi'
import type { TrialPage, TrialSummary } from '../types/trial'

export type TrialPagesState =
  | { status: 'loading' | 'unauthorized' | 'notFound' | 'failed' }
  | {
      status: 'loaded'
      trials: TrialSummary[]
      page: number
      totalElements: number
      hasNext: boolean
      isLoadingMore: boolean
      hasMoreError: boolean
    }

type LoadPage = (
  page: number,
  signal: AbortSignal,
) => Promise<ApiResult<TrialPage>>

/** 이미 받은 재판을 빼고 붙인다. 페이지 사이에 순위가 바뀌어도 같은 카드가 두 번 보이지 않게 한다. */
function appendTrials(current: TrialSummary[], next: TrialSummary[]) {
  const ids = new Set(current.map((trial) => trial.trialId))
  return current.concat(next.filter((trial) => !ids.has(trial.trialId)))
}

/**
 * 재판 카드 목록을 페이지 단위로 읽는다. 게시판과 검색 결과가 함께 쓴다.
 * loadPage가 바뀌면(카테고리·검색어·정렬 변경) 첫 페이지부터 다시 읽고,
 * 돌려주는 sentinelRef가 화면에 보이면 다음 페이지를 붙인다.
 */
export function useTrialPages(loadPage: LoadPage) {
  const [state, setState] = useState<TrialPagesState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const pageController = useRef<AbortController | null>(null)
  const isMorePending = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    pageController.current = controller
    isMorePending.current = false
    setState({ status: 'loading' })

    queueMicrotask(() => {
      if (controller.signal.aborted) return
      void loadPage(0, controller.signal)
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
            totalElements: result.data.totalElements,
            hasNext: result.data.hasNext,
            isLoadingMore: false,
            hasMoreError: false,
          })
        })
        .catch(() => {
          if (!controller.signal.aborted) setState({ status: 'failed' })
        })
    })

    return () => controller.abort()
  }, [loadPage, attempt])

  const canLoadMore =
    state.status === 'loaded' &&
    state.hasNext &&
    !state.isLoadingMore &&
    !state.hasMoreError
  const nextPage = state.status === 'loaded' ? state.page + 1 : 0

  const loadMore = useCallback(() => {
    const controller = pageController.current
    if (
      !canLoadMore || !controller || controller.signal.aborted || isMorePending.current
    ) return
    isMorePending.current = true
    setState((previous) =>
      previous.status === 'loaded'
        ? { ...previous, isLoadingMore: true, hasMoreError: false }
        : previous,
    )

    loadPage(nextPage, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        setState((previous) => {
          if (previous.status !== 'loaded') return previous
          if (result.status !== 'loaded') {
            return { ...previous, isLoadingMore: false, hasMoreError: true }
          }
          return {
            ...previous,
            trials: appendTrials(previous.trials, result.data.content),
            page: result.data.page,
            totalElements: result.data.totalElements,
            hasNext: result.data.hasNext,
            isLoadingMore: false,
          }
        })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setState((previous) =>
          previous.status === 'loaded'
            ? { ...previous, isLoadingMore: false, hasMoreError: true }
            : previous,
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) isMorePending.current = false
      })
  }, [canLoadMore, loadPage, nextPage])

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

  function retry() {
    setAttempt((previous) => previous + 1)
  }

  function retryMore() {
    setState((previous) =>
      previous.status === 'loaded'
        ? { ...previous, hasMoreError: false }
        : previous,
    )
  }

  return { state, sentinelRef, retry, retryMore }
}

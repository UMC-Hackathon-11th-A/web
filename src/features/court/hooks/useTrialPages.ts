import { useCallback, useEffect, useRef, useState } from 'react'
import { createSessionCache } from '../../../shared/api/sessionCache'
import { getResourceSession } from '../../../shared/api/tabResource'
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

interface QueryView {
  key: string
  request: typeof fetch
  session: number
  state: TrialPagesState
  pages?: TrialPage[]
  refreshing?: boolean
}

const MAX_CACHED_PAGES = 3
const cache = createSessionCache<string, TrialPage[]>()
const LOADING = { status: 'loading' } as const

function loadedState(pages: TrialPage[]): TrialPagesState {
  const byId = new Map<number, TrialSummary>()
  for (const page of pages) {
    for (const trial of page.content) {
      if (!byId.has(trial.trialId)) byId.set(trial.trialId, trial)
    }
  }

  const last = pages[pages.length - 1]
  return {
    status: 'loaded',
    trials: [...byId.values()],
    page: last.page,
    totalElements: last.totalElements,
    hasNext: last.hasNext,
    isLoadingMore: false,
    hasMoreError: false,
  }
}

export function useTrialPages(
  key: string,
  loadPage: LoadPage,
  request: typeof fetch = fetch,
) {
  const [view, setView] = useState<QueryView>()
  const [attempt, setAttempt] = useState(0)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const pageController = useRef<AbortController | null>(null)
  const isMorePending = useRef(false)
  const session = getResourceSession()
  const current = view?.key === key && view.request === request && view.session === session
    ? view
    : undefined
  const saved = current ? undefined : cache.read(key, request)
  const state = current?.state ?? (saved ? loadedState(saved) : LOADING)

  useEffect(() => {
    const controller = new AbortController()
    pageController.current = controller
    isMorePending.current = false
    const remembered = cache.read(key, request)
    const persist = (pages: TrialPage[]) => cache.write(key, request, pages, session)
    const update = (state: TrialPagesState, pages?: TrialPage[], refreshing = false) =>
      setView({ key, request, session, state, pages, refreshing })

    async function refresh() {
      if (controller.signal.aborted) return
      update(remembered ? loadedState(remembered) : LOADING, remembered, true)

      try {
        const first = await loadPage(0, controller.signal)
        if (controller.signal.aborted || session !== getResourceSession()) return
        if (first.status !== 'loaded') {
          if (first.status !== 'failed') cache.remove(key, request)
          if (first.status === 'failed' && remembered) update(loadedState(remembered), remembered)
          else update({ status: first.status })
          return
        }

        const pages = [first.data]
        const latest = first.data
        if (latest.hasNext && remembered && remembered.length > 1) {
          const results = await Promise.all(
            remembered.slice(1).map(({ page }) => loadPage(page, controller.signal)),
          )
          if (controller.signal.aborted || session !== getResourceSession()) return
          for (const result of results) {
            if (result.status !== 'loaded' || !pages[pages.length - 1].hasNext) break
            pages.push(result.data)
          }
        }

        const next = persist(pages)
        update(loadedState(next), next)
      } catch {
        if (controller.signal.aborted || session !== getResourceSession()) return
        if (remembered) update(loadedState(remembered), remembered)
        else update({ status: 'failed' })
      }
    }

    queueMicrotask(() => void refresh())
    return () => controller.abort()
  }, [key, request, session, loadPage, attempt])

  const canLoadMore =
    Boolean(current?.pages && !current.refreshing) &&
    state.status === 'loaded' &&
    state.hasNext &&
    !state.isLoadingMore &&
    !state.hasMoreError

  const loadMore = useCallback(async () => {
    const controller = pageController.current
    if (
      !canLoadMore || !current?.pages || state.status !== 'loaded' ||
      !controller || controller.signal.aborted || isMorePending.current
    ) return

    isMorePending.current = true
    setView({ ...current, state: { ...state, isLoadingMore: true } })

    try {
      const result = await loadPage(state.page + 1, controller.signal)
      if (controller.signal.aborted || session !== getResourceSession()) return
      if (result.status !== 'loaded') {
        setView({ ...current, state: { ...state, hasMoreError: true } })
        return
      }
      const pages = [...current.pages, result.data]
      cache.write(key, request, pages.slice(0, MAX_CACHED_PAGES), session)
      setView({ ...current, pages, state: loadedState(pages) })
    } catch {
      if (!controller.signal.aborted && session === getResourceSession()) {
        setView({ ...current, state: { ...state, hasMoreError: true } })
      }
    } finally {
      if (!controller.signal.aborted) isMorePending.current = false
    }
  }, [canLoadMore, current, key, loadPage, request, session, state])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !canLoadMore) return

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void loadMore()
    })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [canLoadMore, loadMore])

  function retry() {
    setAttempt((previous) => previous + 1)
  }

  function retryMore() {
    setView((previous) => previous?.state.status === 'loaded'
      ? { ...previous, state: { ...previous.state, hasMoreError: false } }
      : previous)
  }

  return { state, sentinelRef, retry, retryMore }
}

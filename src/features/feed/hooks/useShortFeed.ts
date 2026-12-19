import { useCallback, useEffect, useRef, useState } from 'react'
import { getShortFeed, shortErrorMessage, shortFeedResource, type ShortTrial } from '../api/shortsApi'

interface FeedState {
  trials: ShortTrial[]
  index: number
  nextCursor: string | null
}

interface PendingPage {
  controller: AbortController
  promise: Promise<boolean>
  reportFailure: boolean
}

const EMPTY_FEED: FeedState = {
  trials: [],
  index: 0,
  nextCursor: null,
}

function firstPage(content: ShortTrial[], nextCursor: string | null): FeedState {
  const byId = new Map(content.map((trial) => [trial.trialId, trial]))
  return { ...EMPTY_FEED, trials: [...byId.values()], nextCursor }
}

export function useShortFeed(request: typeof fetch) {
  const [feed, setFeed] = useState<FeedState>(() => {
    const saved = shortFeedResource.read(request)
    return saved.status === 'loaded' ? firstPage(saved.data.content, saved.data.nextCursor) : EMPTY_FEED
  })
  const [loading, setLoading] = useState(() => shortFeedResource.read(request).status !== 'loaded')
  const [paging, setPaging] = useState(false)
  const [message, setMessage] = useState('')
  const [attempt, setAttempt] = useState(0)
  const pendingPage = useRef<PendingPage | null>(null)
  const preloadedCursor = useRef<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const cached = shortFeedResource.read(request)
    const hasCachedPage = attempt === 0 && cached.status === 'loaded'

    async function initialize() {
      const result = await shortFeedResource.load(request, attempt > 0)
      if (controller.signal.aborted) return
      if (hasCachedPage && cached.status === 'loaded' && cached.data.content.length > 0) return

      if (result.status === 'loaded') {
        setFeed(firstPage(result.data.content, result.data.nextCursor))
      } else if (result.status === 'failed') {
        setMessage(shortErrorMessage(result.error, '숏폼을 불러오지 못했어요.'))
      }
      setLoading(false)
    }

    queueMicrotask(() => {
      if (controller.signal.aborted) return
      if (hasCachedPage && cached.status === 'loaded') {
        setFeed(firstPage(cached.data.content, cached.data.nextCursor))
        setLoading(false)
      }
      void initialize()
    })
    return () => {
      controller.abort()
      pendingPage.current?.controller.abort()
      pendingPage.current = null
    }
  }, [request, attempt])

  function reload() {
    preloadedCursor.current = null
    setPaging(false)
    setFeed(EMPTY_FEED)
    setMessage('')
    setLoading(true)
    setAttempt((value) => value + 1)
  }

  function previous() {
    setMessage('')
    setFeed((current) => ({
      ...current,
      index: Math.max(0, current.index - 1),
    }))
  }

  function next() {
    setMessage('')
    setFeed((current) => ({
      ...current,
      index: Math.min(current.index + 1, current.trials.length - 1),
    }))
  }

  const loadNext = useCallback((background = false): Promise<boolean> => {
    if (pendingPage.current) {
      if (!background) pendingPage.current.reportFailure = true
      return pendingPage.current.promise
    }
    if (!feed.nextCursor) return Promise.resolve(false)
    if (!background) setMessage('')

    const controller = new AbortController()
    setPaging(true)
    const promise = Promise.resolve().then(async () => {
      if (controller.signal.aborted) return false

      try {
        let cursor: string | null = feed.nextCursor
        const seenCursors = new Set<string>()
        const knownIds = new Set(feed.trials.map((trial) => trial.trialId))
        const added: ShortTrial[] = []

        while (cursor && !seenCursors.has(cursor) && added.length === 0) {
          seenCursors.add(cursor)
          const page = await getShortFeed(cursor, controller.signal, request)
          for (const trial of page.content) {
            if (knownIds.has(trial.trialId)) continue
            knownIds.add(trial.trialId)
            added.push(trial)
          }
          cursor = page.nextCursor
        }

        if (controller.signal.aborted) return false
        setFeed((current) => ({
          ...current,
          trials: [...current.trials, ...added],
          nextCursor: cursor && !seenCursors.has(cursor) ? cursor : null,
        }))
        return added.length > 0
      } catch (error) {
        if (!controller.signal.aborted && pendingPage.current?.reportFailure) {
          setMessage(shortErrorMessage(error, '다음 재판을 불러오지 못했어요.'))
        }
        return false
      } finally {
        if (pendingPage.current?.controller === controller) {
          pendingPage.current = null
          setPaging(false)
        }
      }
    })
    pendingPage.current = { controller, promise, reportFailure: !background }
    return promise
  }, [feed.nextCursor, feed.trials, request])

  useEffect(() => {
    const cursor = feed.nextCursor
    if (
      loading || !cursor || !feed.trials.length ||
      feed.trials.length - feed.index > 2 || preloadedCursor.current === cursor
    ) return

    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      preloadedCursor.current = cursor
      void loadNext(true)
    })
    return () => { cancelled = true }
  }, [feed.index, feed.nextCursor, feed.trials.length, loadNext, loading])

  return { ...feed, loading, paging, message, previous, next, loadNext, reload }
}

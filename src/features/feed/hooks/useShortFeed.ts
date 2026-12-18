import { useEffect, useRef, useState } from 'react'
import { getShortFeed, shortErrorMessage, type ShortTrial } from '../api/shortsApi'

interface FeedState {
  trials: ShortTrial[]
  index: number
  nextCursor: string | null
}

const EMPTY_FEED: FeedState = {
  trials: [],
  index: 0,
  nextCursor: null,
}

export function useShortFeed(request: typeof fetch) {
  const [feed, setFeed] = useState<FeedState>(EMPTY_FEED)
  const [loading, setLoading] = useState(true)
  const [paging, setPaging] = useState(false)
  const [message, setMessage] = useState('')
  const [attempt, setAttempt] = useState(0)
  const pendingPage = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function initialize() {
      try {
        const { content, nextCursor } = await getShortFeed(
          null,
          controller.signal,
          request,
        )
        const byId = new Map(content.map((trial) => [trial.trialId, trial]))
        if (!controller.signal.aborted) {
          setFeed({ ...EMPTY_FEED, trials: [...byId.values()], nextCursor })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setMessage(shortErrorMessage(error, '숏폼을 불러오지 못했어요.'))
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    queueMicrotask(() => {
      if (!controller.signal.aborted) void initialize()
    })
    return () => {
      controller.abort()
      pendingPage.current?.abort()
      pendingPage.current = null
    }
  }, [request, attempt])

  function reload() {
    setFeed(EMPTY_FEED)
    setMessage('')
    setLoading(true)
    setAttempt((value) => value + 1)
  }

  function previous() {
    if (pendingPage.current) return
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

  async function loadNext() {
    if (pendingPage.current || !feed.nextCursor) return false
    setMessage('')

    const controller = new AbortController()
    pendingPage.current = controller
    setPaging(true)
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
      if (!controller.signal.aborted) {
        setMessage(shortErrorMessage(error, '다음 재판을 불러오지 못했어요.'))
      }
      return false
    } finally {
      if (pendingPage.current === controller) {
        pendingPage.current = null
        setPaging(false)
      }
    }
  }

  return { ...feed, loading, paging, message, previous, next, loadNext, reload }
}

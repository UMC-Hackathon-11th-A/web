import { useEffect, useState } from 'react'
import { createSessionCache } from '../../../shared/api/sessionCache'
import { getResourceSession } from '../../../shared/api/tabResource'

type LoadState<T> =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'loaded'; data: T }

type MyDataOptions<T> = {
  key: string
  request: typeof fetch
  cache?: ReturnType<typeof createSessionCache<string, T>>
}

export function useMyData<T>(
  load: (signal: AbortSignal) => Promise<T>,
  options?: MyDataOptions<T>,
) {
  const { key, request, cache } = options ?? {}
  const [view, setView] = useState<{
    key?: string
    request?: typeof fetch
    session: number
    state: LoadState<T>
  }>()
  const [attempt, setAttempt] = useState(0)
  const session = getResourceSession()
  const current = view && view.key === key && view.request === request && view.session === session
    ? view.state
    : undefined
  const cached = !current && cache && key !== undefined && request ? cache.read(key, request) : undefined
  const state: LoadState<T> = current ?? (cached === undefined
    ? { status: 'loading' }
    : { status: 'loaded', data: cached })

  useEffect(() => {
    const controller = new AbortController()

    queueMicrotask(() => {
      if (controller.signal.aborted) return
      void load(controller.signal)
        .then((data) => {
          if (controller.signal.aborted || session !== getResourceSession()) return
          const next = cache && key !== undefined && request ? cache.write(key, request, data, session) : data
          setView((previous) => {
            if (
              previous && previous.key === key && previous.request === request && previous.session === session &&
              previous.state.status === 'loaded' && previous.state.data === next
            ) return previous
            return { key, request, session, state: { status: 'loaded', data: next } }
          })
        })
        .catch(() => {
          if (controller.signal.aborted || session !== getResourceSession()) return
          if (!cache || key === undefined || !request || cache.read(key, request) === undefined) {
            setView({ key, request, session, state: { status: 'failed' } })
          }
        })
    })

    return () => controller.abort()
  }, [attempt, cache, key, load, request, session])

  function retry() {
    if (state.status === 'failed') {
      setView({ key, request, session, state: { status: 'loading' } })
    }
    setAttempt((previous) => previous + 1)
  }

  return { state, retry }
}

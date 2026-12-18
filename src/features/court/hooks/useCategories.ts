import { useEffect, useState } from 'react'
import { getAccessToken } from '../../../shared/api/authSession'
import { getCategories, type ApiResult } from '../api/courtApi'
import type { Category } from '../types/trial'

const CACHE_DURATION_MS = 30_000

interface CachedCategories {
  data: Category[]
  expiresAt: number
  token: string
}

const cache = new WeakMap<typeof fetch, CachedCategories>()
type CategoryState = ApiResult<Category[]> | { status: 'loading' }

function readCategories(request: typeof fetch): CategoryState {
  const saved = cache.get(request)
  if (saved && saved.expiresAt > Date.now() && saved.token === getAccessToken()) {
    return { status: 'loaded', data: saved.data }
  }
  return { status: 'loading' }
}

export function useCategories(request: typeof fetch = fetch) {
  const [state, setState] = useState(() => readCategories(request))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    queueMicrotask(() => {
      if (controller.signal.aborted) return
      const cached = readCategories(request)
      if (cached.status === 'loaded') {
        setState(cached)
        return
      }

      setState({ status: 'loading' })
      const previousToken = getAccessToken()
      getCategories(controller.signal, request)
        .then((result) => {
          if (controller.signal.aborted) return
          const token = getAccessToken()
          if (result.status === 'loaded' && token && (!previousToken || previousToken === token)) {
            cache.set(request, { data: result.data, token, expiresAt: Date.now() + CACHE_DURATION_MS })
          }
          setState(result)
        })
        .catch(() => {
          if (!controller.signal.aborted) setState({ status: 'failed' })
        })
    })

    return () => controller.abort()
  }, [request, attempt])

  function retry() {
    cache.delete(request)
    setState({ status: 'loading' })
    setAttempt((current) => current + 1)
  }

  return { state, retry }
}

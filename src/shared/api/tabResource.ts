import { getAuthStatus, subscribeAuth } from './authSession'

type TabState<T> =
  | { status: 'loading' }
  | { status: 'loaded'; data: T }
  | { status: 'failed'; error: unknown }

interface Entry<T> {
  state: TabState<T>
  expiresAt: number
  session: number
  pending?: Promise<TabState<T>>
  listeners: Set<() => void>
}

export interface TabResource<T> {
  read: (request: typeof fetch) => TabState<T>
  subscribe: (request: typeof fetch, listener: () => void) => () => void
  load: (request: typeof fetch, force?: boolean) => Promise<TabState<T>>
  updateLoaded: (request: typeof fetch, update: (data: T) => T) => void
}

const FRESH_FOR_MS = 30_000
const RETRY_AFTER_MS = 3_000
const LOADING = { status: 'loading' } as const
const activeRequests = new Set<AbortController>()

let session = 0
export const getResourceSession = () => session

let status = getAuthStatus()
subscribeAuth(() => {
  const next = getAuthStatus()
  if (status === 'authenticated' && next !== 'authenticated') {
    session += 1
    activeRequests.forEach((controller) => controller.abort())
  }
  status = next
})

export function createTabResource<T>(
  fetchData: (signal: AbortSignal, request: typeof fetch) => Promise<T>,
  isSuccess: (data: T) => boolean = () => true,
): TabResource<T> {
  const entries = new WeakMap<typeof fetch, Entry<T>>()

  function entryFor(request: typeof fetch) {
    let entry = entries.get(request)
    if (!entry) {
      entry = { state: LOADING, expiresAt: 0, session, listeners: new Set() }
      entries.set(request, entry)
    } else if (entry.session !== session) {
      entry.state = LOADING
      entry.expiresAt = 0
      entry.pending = undefined
      entry.session = session
    }
    return entry
  }

  function load(request: typeof fetch, force = false) {
    const entry = entryFor(request)
    if (entry.pending && !force) return entry.pending
    if (!force && Date.now() < entry.expiresAt) return Promise.resolve(entry.state)

    const startedInSession = session
    const controller = new AbortController()
    activeRequests.add(controller)
    if (force && !(entry.state.status === 'loaded' && isSuccess(entry.state.data))) {
      entry.state = LOADING
      entry.listeners.forEach((listener) => listener())
    }
    const pending = Promise.resolve()
      .then(() => fetchData(controller.signal, request))
      .then(
        (data): TabState<T> => ({ status: 'loaded', data }),
        (error: unknown): TabState<T> => ({ status: 'failed', error }),
      )
      .then((result): TabState<T> => {
        activeRequests.delete(controller)
        if (startedInSession !== session) return LOADING
        // 칭호 변경 등으로 다시 조회한 뒤 이전 응답이 도착해도 최신 요청을 덮지 않는다.
        if (entry.pending !== pending) return entry.state
        entry.pending = undefined

        const success = result.status === 'loaded' && isSuccess(result.data)
        const hasData = entry.state.status === 'loaded' && isSuccess(entry.state.data)
        if (success || !hasData) entry.state = result
        entry.expiresAt = Date.now() + (success ? FRESH_FOR_MS : RETRY_AFTER_MS)
        entry.listeners.forEach((listener) => listener())
        return entry.state
      })

    entry.pending = pending
    return pending
  }

  return {
    load,
    read: (request) => entryFor(request).state,
    updateLoaded(request, update) {
      const entry = entryFor(request)
      if (entry.state.status !== 'loaded') return
      entry.state = { status: 'loaded', data: update(entry.state.data) }
      entry.listeners.forEach((listener) => listener())
    },
    subscribe(request, listener) {
      const { listeners } = entryFor(request)
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }
}

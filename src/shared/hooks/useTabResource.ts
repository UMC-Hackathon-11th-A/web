import { useCallback, useEffect, useSyncExternalStore } from 'react'
import type { TabResource } from '../api/tabResource'

export function useTabResource<T>(resource: TabResource<T>, request: typeof fetch, enabled = true) {
  const subscribe = useCallback(
    (listener: () => void) => resource.subscribe(request, listener),
    [request, resource],
  )
  const read = useCallback(() => resource.read(request), [request, resource])
  const state = useSyncExternalStore(subscribe, read)

  useEffect(() => {
    if (enabled) void resource.load(request)
  }, [enabled, request, resource])

  return { state, retry: () => void resource.load(request, true) }
}

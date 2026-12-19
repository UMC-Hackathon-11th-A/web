import { getResourceSession } from './tabResource'

export function createSessionCache<Key, Data>(limit = 32) {
  const caches = new WeakMap<typeof fetch, { session: number; values: Map<Key, Data> }>()

  function valuesFor(request: typeof fetch) {
    const session = getResourceSession()
    const saved = caches.get(request)
    if (saved?.session === session) return saved.values

    const values = new Map<Key, Data>()
    caches.set(request, { session, values })
    return values
  }

  return {
    read(key: Key, request: typeof fetch) {
      return valuesFor(request).get(key)
    },
    write(key: Key, request: typeof fetch, value: Data, session = getResourceSession()) {
      if (session !== getResourceSession()) return value

      const values = valuesFor(request)
      const previous = values.get(key)
      const next = previous !== undefined && JSON.stringify(previous) === JSON.stringify(value)
        ? previous
        : value
      values.delete(key)
      values.set(key, next)
      if (values.size > limit) {
        const oldest = values.keys().next()
        if (!oldest.done) values.delete(oldest.value)
      }
      return next
    },
    remove(key: Key, request: typeof fetch) {
      valuesFor(request).delete(key)
    },
  }
}

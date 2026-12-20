const NAVIGATION_EVENT = 'app:navigate'

export function getLocationSnapshot() {
  return window.location.origin + window.location.pathname + window.location.search
}

export function subscribeLocation(listener: () => void) {
  window.addEventListener('popstate', listener)
  window.addEventListener(NAVIGATION_EVENT, listener)
  return () => {
    window.removeEventListener('popstate', listener)
    window.removeEventListener(NAVIGATION_EVENT, listener)
  }
}

export function navigateTo(path: string, { replace = false } = {}) {
  const next = new URL(path, window.location.origin)
  if (next.origin !== window.location.origin || next.href === window.location.href) return
  if (replace) window.history.replaceState(null, '', path)
  else window.history.pushState(null, '', path)
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  window.dispatchEvent(new Event(NAVIGATION_EVENT))
}

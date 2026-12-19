import { useSyncExternalStore } from 'react'

const desktop = window.matchMedia('(min-width: 1024px)')

export function subscribeDesktopChange(listener: () => void) {
  desktop.addEventListener('change', listener)
  return () => desktop.removeEventListener('change', listener)
}

export function useDesktop() {
  return useSyncExternalStore(subscribeDesktopChange, () => desktop.matches)
}

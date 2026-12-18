import type { ComponentPropsWithoutRef, MouseEvent } from 'react'
import { navigateTo } from '../utils/navigation'

type AppLinkProps = ComponentPropsWithoutRef<'a'> & { href: string }

export function AppLink({ onClick, ...props }: AppLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    const link = event.currentTarget
    if (
      event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      (link.target && link.target !== '_self') ||
      link.hasAttribute('download') || link.origin !== window.location.origin ||
      link.hash
    ) return

    event.preventDefault()
    navigateTo(link.pathname + link.search)
  }

  return <a {...props} onClick={handleClick} />
}

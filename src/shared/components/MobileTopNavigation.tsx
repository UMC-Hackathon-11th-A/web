import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../utils/cn'
import { TopNav, type TopNavTab } from './TopNav'

const SCROLL_THRESHOLD = 8

interface MobileTopNavigationProps {
  children: ReactNode
  active?: TopNavTab
  onChange: (tab: TopNavTab) => void
}

export function MobileTopNavigation({ children, active, onChange }: MobileTopNavigationProps) {
  const [isTabBarHidden, setIsTabBarHidden] = useState(false)
  const tabsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let previousY = Math.max(0, window.scrollY)
    let distance = 0

    function handleScroll() {
      const currentY = Math.max(0, window.scrollY)
      const movement = currentY - previousY
      previousY = currentY

      if (currentY <= SCROLL_THRESHOLD || tabsRef.current?.querySelector(':focus-visible')) {
        distance = 0
        setIsTabBarHidden(false)
        return
      }
      if (movement === 0) return
      distance = Math.sign(movement) === Math.sign(distance) ? distance + movement : movement
      if (Math.abs(distance) < SCROLL_THRESHOLD) return
      setIsTabBarHidden(distance > 0)
      distance = 0
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="pointer-events-none sticky top-0 z-10 shrink-0">
      <div className="pointer-events-auto relative z-1">{children}</div>
      <div
        ref={tabsRef}
        inert={isTabBarHidden}
        aria-hidden={isTabBarHidden || undefined}
        className={cn(
          'motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out',
          isTabBarHidden ? '-translate-y-full' : 'pointer-events-auto translate-y-0',
        )}
      >
        <TopNav active={active} onChange={onChange} />
      </div>
    </div>
  )
}

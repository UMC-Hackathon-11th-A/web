import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../../shared/utils/cn'

export function OpinionFilterRail({ children, label }: { children: ReactNode; label: string }) {
  const rail = useRef<HTMLDivElement>(null)
  const contents = useRef<HTMLDivElement>(null)
  const [hasMore, setHasMore] = useState(false)

  useEffect(() => {
    const viewport = rail.current
    const inner = contents.current
    if (!viewport || !inner) return

    const update = () => {
      setHasMore(viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 1)
    }
    const observer = new ResizeObserver(update)
    observer.observe(viewport)
    observer.observe(inner)
    viewport.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      viewport.removeEventListener('scroll', update)
    }
  }, [])

  return (
    <div ref={rail} role="group" aria-label={label}
      className={cn(
        'min-w-0 flex-1 overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none]',
        hasMore && '[mask-image:linear-gradient(to_right,black_calc(100%_-_16px),transparent)]',
      )}>
      <div ref={contents} className="flex w-max items-center gap-2 pr-1">{children}</div>
    </div>
  )
}

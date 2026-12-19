import { useEffect, useLayoutEffect, useRef } from 'react'
import closeIcon from '../../../assets/ui/17fa0809329afe9f.svg'

interface ShortsOpinionPanelProps {
  trialId: number
  onTarget: (element: HTMLDivElement | null) => void
  onClose: () => void
}

export function ShortsOpinionPanel({ trialId, onTarget, onClose }: ShortsOpinionPanelProps) {
  const bodyRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    bodyRef.current?.scrollTo(0, 0)
  }, [trialId])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.isComposing && !event.defaultPrevented &&
        !document.querySelector('dialog[open]')) onClose()
    }

    const desktop = window.matchMedia('(min-width: 1024px)')
    desktop.addEventListener('change', onClose)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      desktop.removeEventListener('change', onClose)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  return (
    <aside
      id="shorts-opinions"
      aria-label="의견"
      className="absolute bottom-[22px] left-[calc(100%+20px)] box-border flex h-[calc(100%-38px)] max-h-[680px] w-[var(--panel-width)] flex-col overflow-hidden rounded-[22px] border border-ui-soft bg-white shadow-xl motion-safe:transition-opacity motion-safe:duration-200 motion-safe:starting:opacity-0"
    >
      <div className="relative flex min-h-15 items-center justify-center border-b border-ui-soft">
        <h2 className="m-0 text-[16px] font-bold">의견</h2>
        <button
          className="absolute right-3 grid size-9 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 hover:bg-ui-soft focus-visible:outline-ui-primary"
          aria-label="의견 닫기"
          type="button"
          onClick={onClose}
        >
          <img src={closeIcon} alt="" />
        </button>
      </div>
      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 [scrollbar-width:thin]">
        <div ref={onTarget} />
      </div>
    </aside>
  )
}

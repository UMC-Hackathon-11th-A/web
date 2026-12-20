import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cn } from '../utils/cn'
import { SHEET_CLASS } from './sheetStyles'

const DESKTOP_FRAME_CLASS = [
  'min-[1024px]:my-0 min-[1024px]:h-auto min-[1024px]:max-h-none min-[1024px]:max-w-[600px]',
  'min-[1024px]:open:grid min-[1024px]:place-items-center min-[1024px]:rounded-none',
  'min-[1024px]:p-5 min-[1024px]:shadow-none',
].join(' ')

const DESKTOP_BACKDROP_CLASS = {
  frame: 'min-[1024px]:bg-black/50 min-[1024px]:backdrop:bg-transparent',
  page: 'min-[1024px]:bg-transparent min-[1024px]:backdrop:bg-black/50',
  none: 'min-[1024px]:bg-transparent min-[1024px]:backdrop:bg-transparent',
}

interface BottomSheetProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  desktopBackdrop?: keyof typeof DESKTOP_BACKDROP_CLASS
  desktopViewportCentered?: boolean
}

/** 모바일에서는 하단 시트, PC에서는 중앙 확인 창을 표시한다. */
export function BottomSheet({
  open,
  title,
  onClose,
  children,
  desktopBackdrop = 'frame',
  desktopViewportCentered = false,
}: BottomSheetProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return
    const trigger = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      className={cn(
        SHEET_CLASS,
        DESKTOP_FRAME_CLASS,
        desktopViewportCentered
          ? 'min-[1024px]:top-0 min-[1024px]:left-0'
          : 'min-[1024px]:top-[var(--desktop-header-height,0px)] min-[1024px]:left-[var(--sidebar-width,0px)]',
        DESKTOP_BACKDROP_CLASS[desktopBackdrop],
      )}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="px-5 pb-[max(24px,env(safe-area-inset-bottom))] min-[1024px]:box-border min-[1024px]:w-full min-[1024px]:max-w-[448px] min-[1024px]:rounded-[20px] min-[1024px]:bg-white min-[1024px]:p-6 min-[1024px]:shadow-xl">
        <div className={cn(
          'grid justify-items-center gap-3 pt-2 pb-3 min-[1024px]:justify-items-start min-[1024px]:pt-0',
          desktopViewportCentered && 'min-[1024px]:pb-4',
        )}>
          <span className="h-1 w-9 rounded-full bg-ui-disabled min-[1024px]:hidden" aria-hidden="true" />
          <h2
            id={titleId}
            className={cn(
              'm-0 text-[18px]/[26px] font-bold text-ui-text',
              desktopViewportCentered && 'min-[1024px]:text-[22px]/[30px] min-[1024px]:tracking-[-0.11px]',
            )}
          >
            {title}
          </h2>
        </div>
        {children}
      </div>
    </dialog>
  )
}

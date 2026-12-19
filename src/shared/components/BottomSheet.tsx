import { useEffect, useId, useRef, type ReactNode } from 'react'
import { SHEET_CLASS } from './sheetStyles'

interface BottomSheetProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

/** 모바일에서는 하단 시트, PC에서는 중앙 확인 창을 표시한다. */
export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      className={SHEET_CLASS + ' min-[1024px]:max-w-[448px]'}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="px-5 pb-[max(24px,env(safe-area-inset-bottom))] min-[1024px]:p-6">
        <div className="grid justify-items-center gap-3 pt-2 pb-3 min-[1024px]:justify-items-start min-[1024px]:pt-0">
          <span className="h-1 w-9 rounded-full bg-ui-disabled min-[1024px]:hidden" aria-hidden="true" />
          <h2
            id={titleId}
            className="m-0 text-[18px]/[26px] font-bold text-ui-text"
          >
            {title}
          </h2>
        </div>
        {children}
      </div>
    </dialog>
  )
}

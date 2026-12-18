import { useEffect, useId, type ReactNode } from 'react'

interface BottomSheetProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

/**
 * 화면 아래에서 올라오는 시트 (Figma Sheet header + Dim).
 * 배경을 누르거나 Esc를 누르면 닫힌다. 탈퇴 확인, 의견 모달 등에서 함께 쓴다.
 */
export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* 어두운 배경: 누르면 닫힘 */}
      <button
        className="absolute inset-0 cursor-default border-0 bg-black/50 p-0"
        type="button"
        aria-label="닫기"
        tabIndex={-1}
        onClick={onClose}
      />
      <section
        className="relative box-border w-full max-w-[600px] rounded-t-[20px] bg-white pb-6 shadow-[0_-4px_24px_0_rgb(19_23_31/0.12)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="grid justify-items-center gap-3 pt-2 pb-3">
          <span className="h-1 w-9 rounded-full bg-ui-disabled" aria-hidden="true" />
          <h2
            id={titleId}
            className="m-0 text-[18px]/[26px] font-bold text-ui-text"
          >
            {title}
          </h2>
        </div>
        <div className="px-5">{children}</div>
      </section>
    </div>
  )
}

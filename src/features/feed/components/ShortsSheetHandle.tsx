import { useRef, type PointerEvent } from 'react'
import closeIcon from '../../../assets/ui/17fa0809329afe9f.svg'

const CLOSE_DISTANCE = 72

export function ShortsSheetHandle({
  onMove,
  onClose,
}: {
  onMove: (distance: number) => void
  onClose: () => void
}) {
  const gesture = useRef<{ pointerId: number; startY: number } | null>(null)
  const suppressClick = useRef(false)

  function finish(event: PointerEvent<HTMLButtonElement>, canceled: boolean) {
    const start = gesture.current
    if (!start || start.pointerId !== event.pointerId) return

    gesture.current = null
    const distance = event.clientY - start.startY
    suppressClick.current = canceled || Math.abs(distance) > 8
    onMove(0)
    if (!canceled && distance >= CLOSE_DISTANCE) onClose()
  }

  return (
    <button
      type="button"
      aria-label="의견 모달 닫기"
      className="-mt-3 grid h-6 w-16 touch-none cursor-pointer place-items-center justify-self-center rounded-full border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 min-[1024px]:mt-0 min-[1024px]:size-9 min-[1024px]:justify-self-end min-[1024px]:hover:bg-ui-soft"
      onPointerDown={(event) => {
        if (window.matchMedia('(min-width: 1024px)').matches) {
          suppressClick.current = false
          return
        }
        if (!event.isPrimary || event.button !== 0) return
        gesture.current = { pointerId: event.pointerId, startY: event.clientY }
        suppressClick.current = false
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        const start = gesture.current
        if (start?.pointerId === event.pointerId) onMove(Math.max(0, event.clientY - start.startY))
      }}
      onPointerUp={(event) => finish(event, false)}
      onPointerCancel={(event) => finish(event, true)}
      onLostPointerCapture={(event) => finish(event, true)}
      onClick={(event) => {
        if (event.detail === 0 || !suppressClick.current) onClose()
        suppressClick.current = false
      }}
    >
      <span aria-hidden="true" className="h-1 w-9 rounded-full bg-ui-disabled min-[1024px]:hidden" />
      <img className="hidden min-[1024px]:block" src={closeIcon} alt="" />
    </button>
  )
}

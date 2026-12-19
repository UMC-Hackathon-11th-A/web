import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { TITLE_EARNED_EVENT } from '../utils/titleEarned'

export function TitleEarnedToast() {
  const [notice, setNotice] = useState<{ title: string; target: HTMLElement }>()

  useEffect(() => {
    let timer: number | undefined

    function show(event: Event) {
      if (!(event instanceof CustomEvent) || typeof event.detail !== 'string') return

      const dialogs = Array.from(document.querySelectorAll<HTMLDialogElement>('dialog[open]'))
      setNotice({ title: event.detail, target: dialogs.at(-1) ?? document.body })
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setNotice(undefined), 3500)
    }

    window.addEventListener(TITLE_EARNED_EVENT, show)
    return () => {
      window.removeEventListener(TITLE_EARNED_EVENT, show)
      window.clearTimeout(timer)
    }
  }, [])

  if (!notice) return null
  return createPortal(
    <div
      role="status"
      className="pointer-events-none fixed top-[max(16px,env(safe-area-inset-top))] left-1/2 z-75 w-max max-w-[calc(100%_-_2rem)] -translate-x-1/2 rounded-xl bg-ui-primary-dark px-4 py-2.5 text-sm font-semibold break-words text-white shadow-lg"
    >
      ‘{notice.title}’ 칭호를 획득했어요!
    </div>,
    notice.target,
  )
}

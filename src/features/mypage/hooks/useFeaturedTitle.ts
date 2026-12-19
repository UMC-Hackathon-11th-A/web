import { useSyncExternalStore } from 'react'
import { createSessionCache } from '../../../shared/api/sessionCache'
import { getResourceSession } from '../../../shared/api/tabResource'
import { updateFeaturedTitle } from '../api/myApi'
import type { MyTitle } from '../types/mypage'

interface Selection {
  title?: MyTitle
  error?: string
}

const selections = createSessionCache<string, ReturnType<typeof createSelection>>()

function createSelection(request: typeof fetch) {
  const session = getResourceSession()
  const listeners = new Set<() => void>()
  let snapshot: Selection = {}
  let saving = false

  function publish(next: Selection) {
    snapshot = next
    listeners.forEach((listener) => listener())
  }

  function clearIfUnused() {
    if (!saving && !listeners.size) snapshot = {}
  }

  async function select(title: MyTitle) {
    if (!title.earned || title.titleId === snapshot.title?.titleId) return
    let confirmed = snapshot.title
    publish({ title })
    if (saving) return

    // 저장은 순서대로 보내고, 대기 중 선택이 여러 번 바뀌면 마지막 선택만 이어서 저장한다.
    saving = true
    while (snapshot.title && session === getResourceSession()) {
      const target = snapshot.title
      try {
        await updateFeaturedTitle(target.titleId, request)
        confirmed = target
      } catch {
        if (target.titleId === snapshot.title?.titleId) {
          publish({ title: confirmed, error: '대표 칭호를 저장하지 못했어요. 다시 선택해 주세요.' })
          break
        }
      }
      if (confirmed?.titleId === snapshot.title?.titleId) break
    }
    saving = false
    clearIfUnused()
  }

  return {
    select,
    read: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
        queueMicrotask(clearIfUnused)
      }
    },
  }
}

export function useFeaturedTitle(request: typeof fetch) {
  const selection = selections.read('featured', request) ??
    selections.write('featured', request, createSelection(request))
  const snapshot = useSyncExternalStore(selection.subscribe, selection.read)
  return { ...snapshot, select: selection.select }
}

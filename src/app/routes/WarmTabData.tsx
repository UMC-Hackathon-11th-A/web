import { useEffect } from 'react'
import { categoriesResource } from '../../features/court/api/courtApi'
import { hotTrialsResource } from '../../features/feed/api/hotTrials'
import { myOverviewResource } from '../../features/mypage/api/myApi'
import { useAuth } from '../../shared/hooks/useAuth'
import type { TopNavTab } from '../../shared/components/TopNav'

const tabResources = {
  home: hotTrialsResource,
  categories: categoriesResource,
  my: myOverviewResource,
} satisfies Record<Exclude<TopNavTab, 'shorts'>, unknown>

export function WarmTabData({ request, activeTab }: { request: typeof fetch; activeTab: TopNavTab }) {
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (!isAuthenticated) return

    let disposed = false
    let timer: number | undefined

    const activeLoad = activeTab === 'shorts' ? Promise.resolve() : tabResources[activeTab].load(request)
    void activeLoad.then(() => {
      if (disposed) return
      timer = window.setTimeout(() => {
        for (const [tab, resource] of Object.entries(tabResources)) {
          if (tab !== activeTab) void resource.load(request)
        }
      }, 120)
    })

    return () => {
      disposed = true
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [activeTab, isAuthenticated, request])

  return null
}

import { useEffect } from 'react'
import { categoriesResource } from '../../features/court/api/courtApi'
import { hotTrialsResource } from '../../features/feed/api/hotTrials'
import { shortFeedResource } from '../../features/feed/api/shortsApi'
import { myOverviewResource } from '../../features/mypage/api/myApi'
import { useAuth } from '../../shared/hooks/useAuth'
import type { TopNavTab } from '../../shared/components/TopNav'

const tabResources = {
  home: hotTrialsResource,
  categories: categoriesResource,
  shorts: shortFeedResource,
  my: myOverviewResource,
} satisfies Record<TopNavTab, unknown>

export function WarmTabData({ request, activeTab }: { request: typeof fetch; activeTab: TopNavTab }) {
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (!isAuthenticated) return

    let disposed = false
    let timer: number | undefined

    void tabResources[activeTab].load(request).then(() => {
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

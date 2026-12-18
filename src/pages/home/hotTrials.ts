export interface HotTrial {
  trialId: number
  categoryName: string
  authorNickname: string
  title: string
  contentPreview: string
  opinionCount: number
  viewCount: number
  createdAt: string
}

type HotTrialsResult =
  | { status: 'loaded'; trials: HotTrial[] }
  | { status: 'unauthorized' | 'failed' }

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export async function getHotTrials(
  signal: AbortSignal,
  request: typeof fetch = fetch,
): Promise<HotTrialsResult> {
  const response = await request(apiBase + '/api/feeds/hot', { signal })

  if (response.status === 401) return { status: 'unauthorized' }
  if (!response.ok) return { status: 'failed' }

  const result: { success?: boolean; data?: HotTrial[] } = await response.json()
  if (result?.success !== true || !Array.isArray(result.data)) {
    return { status: 'failed' }
  }

  return { status: 'loaded', trials: result.data }
}

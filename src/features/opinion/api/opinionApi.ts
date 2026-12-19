import { apiUrl } from '../../../shared/api/apiUrl'
import type { ApiResponse } from '../../../shared/types/api'
import type { OpinionPage, OpinionSort } from '../types/opinion'

export type OpinionPageResult =
  | { status: 'loaded'; data: OpinionPage }
  | { status: 'unauthorized' | 'locked' | 'notFound' | 'failed' }

export async function getOpinionPage(
  trialId: number,
  sort: OpinionSort,
  optionId: number | undefined,
  page: number,
  signal: AbortSignal,
  request: typeof fetch,
): Promise<OpinionPageResult> {
  const query = new URLSearchParams({ sort, page: String(page) })
  if (optionId !== undefined) query.set('optionId', String(optionId))

  const response = await request(
    apiUrl('/api/trials/' + trialId + '/opinions?' + query),
    { signal },
  )
  if (response.status === 401) return { status: 'unauthorized' }
  if (response.status === 404) return { status: 'notFound' }

  const result: Partial<ApiResponse<OpinionPage>> | null =
    await response.json().catch(() => null)
  if (response.status === 403 && result?.code === 'VOTE_REQUIRED') {
    return { status: 'locked' }
  }
  if (
    !response.ok ||
    result?.success !== true ||
    !Array.isArray(result.data?.content) ||
    !Array.isArray(result.data.optionOpinionCounts)
  ) {
    return { status: 'failed' }
  }

  return { status: 'loaded', data: result.data }
}

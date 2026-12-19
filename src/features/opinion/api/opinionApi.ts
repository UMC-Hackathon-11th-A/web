import { apiUrl } from '../../../shared/api/apiUrl'
import type { ApiResponse } from '../../../shared/types/api'
import { showEarnedTitle } from '../../../shared/utils/titleEarned'
import type { OpinionItem, OpinionPage, OpinionSort } from '../types/opinion'

export type OpinionPageResult =
  | { status: 'loaded'; data: OpinionPage }
  | { status: 'unauthorized' | 'locked' | 'notFound' | 'failed' }

export async function setOpinionLike(
  opinionId: number,
  liked: boolean,
  request: typeof fetch,
  signal: AbortSignal,
): Promise<Pick<OpinionItem, 'liked' | 'likeCount'>> {
  const response = await request(apiUrl('/api/opinions/' + opinionId + '/like'), {
    method: liked ? 'PUT' : 'DELETE',
    signal,
  })
  const result: Partial<ApiResponse<Pick<OpinionItem, 'liked' | 'likeCount'>>> | null =
    await response.json().catch(() => null)
  if (response.ok && result?.success && result.data?.liked === liked
    && typeof result.data.likeCount === 'number') return result.data

  if (response.status === 401) throw new Error('로그인한 뒤 좋아요를 누를 수 있어요.')
  if (result?.code === 'SELF_LIKE_NOT_ALLOWED') throw new Error('내 의견에는 좋아요를 누를 수 없어요.')
  if (result?.code === 'VOTE_REQUIRED') throw new Error('투표한 뒤에 좋아요를 누를 수 있어요.')
  if (response.status === 404) throw new Error('의견을 찾을 수 없어요.')
  throw new Error('좋아요를 변경하지 못했어요. 다시 시도해 주세요.')
}

export async function deleteOpinion(
  opinionId: number,
  request: typeof fetch,
  signal: AbortSignal,
): Promise<void> {
  const response = await request(apiUrl('/api/opinions/' + opinionId), { method: 'DELETE', signal })
  const result: Partial<ApiResponse<null>> | null = await response.json().catch(() => null)
  if (response.status === 200 && result?.success) return
  if (response.status === 401) throw new Error('로그인한 뒤 의견을 삭제할 수 있어요.')
  if (response.status === 403) throw new Error('내가 쓴 의견만 삭제할 수 있어요.')
  if (response.status === 404) throw new Error('의견을 찾을 수 없어요.')
  throw new Error('삭제하지 못했어요. 다시 시도해 주세요.')
}

export async function updateOpinion(
  opinionId: number,
  body: string,
  request: typeof fetch,
  signal: AbortSignal,
): Promise<void> {
  const response = await request(apiUrl('/api/opinions/' + opinionId), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
    signal,
  })
  const result: Partial<ApiResponse<{ opinionId: number }>> | null =
    await response.json().catch(() => null)
  if (response.ok && result?.success && result.data?.opinionId === opinionId) return
  if (response.status === 400) throw new Error('의견을 1~300자로 입력해 주세요.')
  if (response.status === 401) throw new Error('로그인한 뒤 의견을 수정할 수 있어요.')
  if (response.status === 403) throw new Error('내가 쓴 의견만 수정할 수 있어요.')
  if (response.status === 404) throw new Error('의견을 찾을 수 없어요.')
  throw new Error('의견을 수정하지 못했어요. 다시 시도해 주세요.')
}

export async function createOpinion(
  trialId: number,
  body: string,
  signal: AbortSignal,
  request: typeof fetch,
  parentOpinionId?: number,
): Promise<void> {
  const response = await request(apiUrl('/api/trials/' + trialId + '/opinions'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body, parentOpinionId }),
    signal,
  })
  const result: Partial<ApiResponse<{ earnedTitle?: string | null }>> | null =
    await response.json().catch(() => null)

  if (response.status === 201 && result?.success === true) {
    if (!signal.aborted) showEarnedTitle(result.data?.earnedTitle)
    return
  }
  if (response.status === 401) throw new Error('로그인한 뒤 의견을 쓸 수 있어요.')
  if (response.status === 403 && result?.code === 'VOTE_REQUIRED') {
    throw new Error('투표한 뒤에 의견을 쓸 수 있어요.')
  }
  if (response.status === 404 && result?.code === 'OPINION_NOT_FOUND') {
    throw new Error('답글을 달 의견을 찾을 수 없어요.')
  }
  if (response.status === 400 && result?.code === 'INVALID_INPUT') {
    throw new Error(parentOpinionId === undefined
      ? '의견을 1~300자로 입력해 주세요.'
      : '이 의견에 답글을 달 수 없어요.')
  }
  throw new Error('의견을 등록하지 못했어요. 다시 시도해 주세요.')
}

export async function getOpinionPage(
  trialId: number,
  sort: OpinionSort,
  optionId: number | undefined,
  page: number,
  signal: AbortSignal,
  request: typeof fetch,
  parentOpinionId?: number,
  size?: number,
): Promise<OpinionPageResult> {
  const query = new URLSearchParams({ sort, page: String(page) })
  if (optionId !== undefined) query.set('optionId', String(optionId))
  if (parentOpinionId !== undefined) query.set('parentOpinionId', String(parentOpinionId))
  if (size !== undefined) query.set('size', String(size))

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

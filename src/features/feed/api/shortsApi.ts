import { apiUrl } from '../../../shared/api/apiUrl'
import { createTabResource } from '../../../shared/api/tabResource'
import { showEarnedTitle } from '../../../shared/utils/titleEarned'

export interface ShortTrial {
  trialId: number
  title: string
  categoryName: string
  authorNickname: string
  contentPreview: string
  opinionCount: number
  viewCount: number
}

export interface ShortOption {
  optionId: number
  label: string
  voteCount: number | null
  voteRatio: number | null
}

export interface ShortDetail {
  title: string
  body: string
  categoryName: string
  authorNickname: string
  voteCount: number
  viewCount: number
  opinionCount?: number
  voted: boolean
  myOptionId: number | null
  options: ShortOption[]
}

interface ShortFeed {
  content: ShortTrial[]
  nextCursor: string | null
}

interface ShortVote {
  myOptionId: number
  voteCount: number
  options: ShortOption[]
  earnedTitle?: string | null
}

export class ShortsRequestError extends Error {
  readonly status: number
  readonly code?: string

  constructor(status: number, code?: string) {
    super('숏폼 API 요청에 실패했습니다.')
    this.status = status
    this.code = code
  }
}

async function fetchData<T>(
  path: string,
  init: RequestInit,
  request: typeof fetch,
): Promise<T> {
  const response = await request(apiUrl(path), init)
  if (!response.ok) {
    const error: { code?: string } | null = await response.json().catch(() => null)
    throw new ShortsRequestError(response.status, error?.code)
  }

  const result: { success?: boolean; data?: T } = await response.json()
  if (result?.success !== true || result.data == null) {
    throw new ShortsRequestError(response.status)
  }

  return result.data
}

export function getShortFeed(
  cursor: string | null,
  signal: AbortSignal,
  request: typeof fetch,
) {
  const query = cursor ? '?' + new URLSearchParams({ cursor }) : ''
  return fetchData<ShortFeed>('/api/feeds/shorts' + query, { signal }, request)
}

export function getShortDetail(
  trialId: number,
  signal: AbortSignal,
  request: typeof fetch,
) {
  return fetchData<ShortDetail>('/api/trials/' + trialId, { signal }, request)
}

const previewResources = new Map<number, ReturnType<typeof createTabResource<ShortDetail>>>()
const MAX_PREVIEW_RESOURCES = 24

export function getShortPreviewResource(trialId: number) {
  const previous = previewResources.get(trialId)
  if (previous) return previous

  const resource = createTabResource((signal, request) =>
    fetchData<ShortDetail>('/api/trials/' + trialId + '/preview', { signal }, request),
  )
  previewResources.set(trialId, resource)
  if (previewResources.size > MAX_PREVIEW_RESOURCES) {
    const oldest = previewResources.keys().next()
    if (!oldest.done) previewResources.delete(oldest.value)
  }
  return resource
}

export async function submitShortVote(
  trialId: number,
  optionId: number,
  signal: AbortSignal,
  request: typeof fetch,
) {
  const result = await fetchData<ShortVote>(
    '/api/trials/' + trialId + '/votes',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ optionId }),
      signal,
    },
    request,
  )
  if (!signal.aborted) showEarnedTitle(result.earnedTitle)
  return result
}

export function shortErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ShortsRequestError && error.status === 401) {
    return '숏폼을 보려면 로그인해 주세요.'
  }
  return fallback
}

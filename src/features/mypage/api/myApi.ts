import type { TrialSummary } from '../../court/types/trial'
import { apiUrl } from '../../../shared/api/apiUrl'
import { createSessionCache } from '../../../shared/api/sessionCache'
import { createTabResource, getResourceSession } from '../../../shared/api/tabResource'
import type { ApiResponse } from '../../../shared/types/api'
import type {
  LikedOpinion,
  MyActivity,
  MyOpinion,
  MyPageResult,
  MyProfile,
  MyStats,
  MyTitles,
} from '../types/mypage'

const MY_API = '/api/members/me'

async function getMyData<T>(path: string, signal: AbortSignal, request: typeof fetch) {
  const response = await request(apiUrl(MY_API + path), { signal })
  if (!response.ok) throw new Error('마이페이지 요청에 실패했어요.')

  const result = (await response.json()) as ApiResponse<T>
  if (result?.success !== true || result.data == null) {
    throw new Error('마이페이지 응답을 읽지 못했어요.')
  }
  return result.data
}

export function getMyOverview(signal: AbortSignal, request: typeof fetch) {
  return Promise.all([
    getMyData<MyProfile>('', signal, request),
    getMyData<MyStats>('/stats', signal, request),
  ])
}

export const myOverviewResource = createTabResource(getMyOverview)
export const titlesCache = createSessionCache<string, MyTitles>()

export function refreshEarnedTitles(request: typeof fetch) {
  titlesCache.remove('titles', request)
  void myOverviewResource.load(request, true)
}

export async function updateFeaturedTitle(titleId: number, request: typeof fetch) {
  const session = getResourceSession()
  await updateProfile('/featured-title', { titleId }, request)
  if (session !== getResourceSession()) return
  const previous = titlesCache.read('titles', request)
  if (previous) titlesCache.write('titles', request, { ...previous, featuredTitleId: titleId })
  void myOverviewResource.load(request, true)
}

export function getMyTitles(signal: AbortSignal, request: typeof fetch) {
  return getMyData<MyTitles>('/titles', signal, request)
}

export function getMyProfile(signal: AbortSignal, request: typeof fetch) {
  return getMyData<MyProfile>('', signal, request)
}

export async function updateNickname(nickname: string, request: typeof fetch) {
  const session = getResourceSession()
  await updateProfile('', { nickname }, request)
  if (session !== getResourceSession()) return
  myOverviewResource.updateLoaded(request, ([profile, stats]) => [{ ...profile, nickname }, stats])
  void myOverviewResource.load(request, true)
}

async function updateProfile(path: string, body: object, request: typeof fetch) {
  const response = await request(apiUrl(MY_API + path), {
    method: path ? 'PUT' : 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const result = (await response.json().catch(() => null)) as ApiResponse<unknown> | null
  if (!response.ok || result?.success !== true) {
    throw new Error(result?.message || '변경하지 못했어요. 다시 시도해 주세요.')
  }
}

export async function getMyActivity(
  activity: MyActivity,
  page: number,
  signal: AbortSignal,
  request: typeof fetch,
) {
  const path = '/' + activity + '?' + new URLSearchParams({ page: String(page) })

  switch (activity) {
    case 'trials':
      return { activity, ...await getMyData<MyPageResult<TrialSummary>>(path, signal, request) }
    case 'votes':
      return { activity, ...await getMyData<MyPageResult<TrialSummary>>(path, signal, request) }
    case 'opinions':
      return { activity, ...await getMyData<MyPageResult<MyOpinion>>(path, signal, request) }
    case 'liked-opinions':
      return { activity, ...await getMyData<MyPageResult<LikedOpinion>>(path, signal, request) }
  }
}

import type { TrialSummary } from '../../court/types/trial'
import { apiUrl } from '../../../shared/api/apiUrl'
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

export function getMyTitles(signal: AbortSignal, request: typeof fetch) {
  return getMyData<MyTitles>('/titles', signal, request)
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
    case 'opinions':
      return { activity, ...await getMyData<MyPageResult<MyOpinion>>(path, signal, request) }
    case 'liked-opinions':
      return { activity, ...await getMyData<MyPageResult<LikedOpinion>>(path, signal, request) }
  }
}

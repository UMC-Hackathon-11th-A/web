import { apiUrl } from '../../../shared/api/apiUrl'
import type { ApiResponse } from '../../../shared/types/api'
import type { TrialDraft } from '../types/write'

export type CreateTrialResult =
  | { status: 'created'; trialId: number }
  | { status: 'unauthorized' }
  | { status: 'invalid'; message: string }
  | { status: 'failed' }

/** 재판 작성 (W101). 성공하면 만들어진 재판 번호를 돌려준다. */
export async function createTrial(
  draft: TrialDraft,
  signal: AbortSignal,
  request: typeof fetch = fetch,
): Promise<CreateTrialResult> {
  const response = await request(apiUrl('/api/trials'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      categoryId: draft.categoryId,
      title: draft.title.trim(),
      body: draft.body.trim(),
      options: [
        { label: draft.optionA.trim() },
        { label: draft.optionB.trim() },
      ],
    }),
    signal,
  })

  if (response.status === 401) return { status: 'unauthorized' }

  const result: Partial<ApiResponse<{ trialId: number }>> | null = await response
    .json()
    .catch(() => null)

  if (response.ok && result?.success === true && result.data?.trialId) {
    return { status: 'created', trialId: result.data.trialId }
  }
  // 서버가 입력 오류로 거절하면 안내 문구를 그대로 보여 준다.
  if (response.status === 400 && result?.message) {
    return { status: 'invalid', message: result.message }
  }
  return { status: 'failed' }
}

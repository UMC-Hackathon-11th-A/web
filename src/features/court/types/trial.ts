export interface Category {
  categoryId: number
  name: string
  description: string | null
  activeTrialCount?: number | null
}

/** 재판 목록 카드에 필요한 값. 홈·게시판·검색·내가 쓴 재판이 같은 형식을 쓴다. */
export interface TrialSummary {
  trialId: number
  categoryName: string
  authorNickname: string
  title: string
  contentPreview: string
  opinionCount: number
  viewCount: number
  createdAt: string
}

export interface TrialPage {
  content: TrialSummary[]
  page: number
  size: number
  totalElements: number
  hasNext: boolean
}

export type TrialSort = 'popular' | 'latest'

export const TRIAL_SORT_OPTIONS = [
  { value: 'popular', label: '인기순' },
  { value: 'latest', label: '최신순' },
] as const satisfies readonly { value: TrialSort; label: string }[]

/** 주소의 sort 값을 읽는다. 모르는 값이면 기본값인 인기순으로 본다. */
export function readTrialSort(value: string | null): TrialSort {
  return value === 'latest' ? 'latest' : 'popular'
}

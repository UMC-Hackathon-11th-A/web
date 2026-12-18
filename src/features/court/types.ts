export interface Category {
  categoryId: number
  name: string
  description: string | null
  activeTrialCount: number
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

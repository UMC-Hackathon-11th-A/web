export type OpinionSort = 'recommended' | 'latest'

export interface OpinionItem {
  opinionId: number
  authorNickname: string
  featuredTitle: { titleId: number; name: string } | null
  optionId: number
  optionLabel: string
  body: string
  likeCount: number
  liked: boolean
  isBest: boolean
  createdAt: string
}

export interface OpinionPage {
  content: OpinionItem[]
  hasNext: boolean
  totalOpinionCount: number
  optionOpinionCounts: { optionId: number; opinionCount: number }[]
}

export interface OpinionAreaProps {
  trialId: number
  voted: boolean
  options: readonly { optionId: number; label: string }[]
  request?: typeof fetch
}

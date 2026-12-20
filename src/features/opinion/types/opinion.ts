export type OpinionSort = 'recommended' | 'latest'

export interface OpinionItem {
  opinionId: number
  parentOpinionId: number | null
  authorNickname: string
  featuredTitle: { titleId: number; name: string } | null
  optionId: number
  optionLabel: string
  body: string
  likeCount: number
  liked: boolean
  isMine: boolean
  isBest: boolean
  createdAt: string
}

export interface DeletedOpinionParent {
  opinionId: number
  message: string
}

export interface OpinionPage {
  content: OpinionItem[]
  deletedParents?: DeletedOpinionParent[]
  hasNext: boolean
  totalElements: number
  totalOpinionCount: number
  optionOpinionCounts: { optionId: number; opinionCount: number }[]
}

export type OpinionListCounts = Pick<OpinionPage, 'totalOpinionCount' | 'optionOpinionCounts'>

export interface OpinionAreaProps {
  trialId: number
  voted: boolean
  hideEmptySubmit?: boolean
  options: readonly { optionId: number; label: string }[]
  onOpinionCountChange?: (count: number) => void
  request?: typeof fetch
}

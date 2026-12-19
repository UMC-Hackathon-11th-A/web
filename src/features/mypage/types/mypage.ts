export type MyActivity = 'trials' | 'opinions' | 'liked-opinions' | 'votes'

export interface MyProfile {
  memberId: number
  loginId: string
  nickname: string
  featuredTitle: { titleId: number; name: string } | null
}

export interface MyStats {
  trialCount: number
  opinionCount: number
  receivedLikeCount: number
  level: number
  rankName: string
  nextLevelMinLikes: number | null
}

interface OpinionSummary {
  opinionId: number
  body: string
  likeCount: number
  trial: { trialId: number; title: string }
}

export interface MyOpinion extends OpinionSummary {
  optionLabel: string
  createdAt: string
}

export interface LikedOpinion extends OpinionSummary {
  authorNickname: string
  likedAt: string
}

export interface MyTitle {
  titleId: number
  name: string
  conditionText: string
  earned: boolean
}

export interface MyTitles {
  featuredTitleId: number | null
  titles: MyTitle[]
}

export interface MyPageResult<T> {
  content: T[]
  page: number
  totalElements: number
  hasNext: boolean
}

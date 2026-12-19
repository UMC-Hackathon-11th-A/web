import type { MyStats } from '../types/mypage'

export function getLevelProgress(stats: MyStats) {
  const nextLevelMinLikes = stats.level >= 50 ? null : stats.nextLevelMinLikes
  const remaining = nextLevelMinLikes === null ? null : Math.max(0, nextLevelMinLikes - stats.receivedLikeCount)
  const progress = nextLevelMinLikes === null
    ? 100
    : Math.min(100, Math.max(0, stats.receivedLikeCount / Math.max(1, nextLevelMinLikes) * 100))

  return { nextLevelMinLikes, remaining, progress }
}

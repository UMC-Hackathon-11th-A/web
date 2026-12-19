import type { ReactNode, RefObject } from 'react'
import type { TrialPagesState } from '../hooks/useTrialPages'
import { RetryMessage, StatusMessage } from '../../../shared/components/StatusMessage'
import { ScreenSkeleton } from '../../../shared/components/ScreenSkeleton'
import { Skeleton } from '../../../shared/components/Skeleton'
import { TrialCard } from './TrialCard'

interface TrialListProps {
  state: TrialPagesState
  sentinelRef: RefObject<HTMLDivElement | null>
  onRetry: () => void
  onRetryMore: () => void
  empty: ReactNode
  notFound?: string
  showCategory?: boolean
}

/** 페이지 단위 재판 카드 목록과 로딩·빈 결과·오류 표시 */
export function TrialList({
  state,
  sentinelRef,
  onRetry,
  onRetryMore,
  empty,
  notFound = '찾을 수 없어요.',
  showCategory = true,
}: TrialListProps) {
  if (state.status === 'loading') {
    return <ScreenSkeleton screen="feed" />
  }
  if (state.status === 'unauthorized') {
    return <StatusMessage>재판을 보려면 로그인해 주세요.</StatusMessage>
  }
  if (state.status === 'notFound') {
    return <StatusMessage>{notFound}</StatusMessage>
  }
  if (state.status !== 'loaded') {
    return (
      <RetryMessage onRetry={onRetry}>재판을 불러오지 못했어요.</RetryMessage>
    )
  }
  if (state.trials.length === 0) return empty

  return (
    <>
      <ul className="m-0 list-none p-0">
        {state.trials.map((trial) => (
          <li key={trial.trialId}>
            <TrialCard trial={trial} showCategory={showCategory} />
          </li>
        ))}
      </ul>
      {state.isLoadingMore && (
        <div role="status" aria-label="다음 재판 불러오는 중" className="grid gap-2 py-3">
          <Skeleton className="h-5 w-2/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
      )}
      {state.hasMoreError && (
        <RetryMessage onRetry={onRetryMore}>
          다음 재판을 불러오지 못했어요.
        </RetryMessage>
      )}
      <div ref={sentinelRef} className="h-px" />
    </>
  )
}

import '../court.css'
import './TrialList.css'

import type { ReactNode, RefObject } from 'react'
import { Button } from '../../../shared/components/Button'
import type { TrialPagesState } from '../hooks/useTrialPages'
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
    return (
      <p role="status" className="court-status">
        재판을 불러오는 중이에요.
      </p>
    )
  }
  if (state.status === 'unauthorized') {
    return (
      <p role="status" className="court-status">
        재판을 보려면 로그인해 주세요.
      </p>
    )
  }
  if (state.status === 'notFound') {
    return (
      <p role="status" className="court-status">
        {notFound}
      </p>
    )
  }
  if (state.status !== 'loaded') {
    return (
      <div className="court-error">
        <p role="status" className="court-status">
          재판을 불러오지 못했어요.
        </p>
        <Button variant="secondary" size="medium" onClick={onRetry}>
          다시 시도
        </Button>
      </div>
    )
  }
  if (state.trials.length === 0) return empty

  return (
    <>
      <ul className="trial-list">
        {state.trials.map((trial) => (
          <li key={trial.trialId}>
            <TrialCard trial={trial} showCategory={showCategory} />
          </li>
        ))}
      </ul>
      {state.isLoadingMore && (
        <p role="status" className="court-status">
          더 불러오는 중이에요.
        </p>
      )}
      {state.hasMoreError && (
        <div className="court-error">
          <p role="status" className="court-status">
            다음 재판을 불러오지 못했어요.
          </p>
          <Button variant="secondary" size="medium" onClick={onRetryMore}>
            다시 시도
          </Button>
        </div>
      )}
      <div ref={sentinelRef} className="trial-list-sentinel" />
    </>
  )
}

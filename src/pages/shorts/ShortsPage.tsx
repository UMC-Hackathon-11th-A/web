import './ShortsPage.css'

import type { ReactNode } from 'react'
import previousIcon from '../../assets/ui/119440c878bb7b92.svg'
import nextIcon from '../../assets/ui/27a827b120222c10.svg'
import { Button } from '../../shared/components/Button'
import { ShortTrialCard, type ShortsOpinionContext } from './ShortTrialCard'
import type { ShortTrial } from './shortsApi'
import { useShortCarousel } from './useShortCarousel'
import { useShortFeed } from './useShortFeed'

interface ShortsPageProps {
  request?: typeof fetch
  renderOpinions?: (context: ShortsOpinionContext) => ReactNode
}

function Neighbor({
  side,
  trial,
  request,
}: {
  side: 'previous' | 'next'
  trial?: ShortTrial
  request: typeof fetch
}) {
  return (
    <div
      className="shorts-neighbor"
      data-side={side}
      aria-hidden="true"
      inert
    >
      {trial && <ShortTrialCard trial={trial} request={request} />}
    </div>
  )
}

export function ShortsPage({
  request = fetch,
  renderOpinions,
}: ShortsPageProps) {
  const feed = useShortFeed(request)
  const active = feed.trials[feed.index]
  const previous = feed.trials[feed.index - 1]
  const next = feed.trials[feed.index + 1]
  const hasPrevious = Boolean(previous)
  const hasNext = Boolean(next || feed.nextCursor)
  const carousel = useShortCarousel({
    activeId: active?.trialId,
    hasPrevious,
    hasNext,
    nextIsLoaded: Boolean(next),
    loadNext: feed.loadNext,
    previous: feed.previous,
    next: feed.next,
  })

  return (
    <section
      className="shorts-page"
      aria-label="숏폼"
      ref={carousel.stageRef}
      onPointerDown={carousel.handlePointerDown}
      onPointerMove={carousel.handlePointerMove}
      onPointerUp={carousel.handlePointerUp}
      onPointerCancel={carousel.cancelGesture}
      onLostPointerCapture={carousel.cancelGesture}
    >
      {previous && (
        <Neighbor side="previous" trial={previous} request={request} />
      )}
      {hasNext && <Neighbor side="next" trial={next} request={request} />}
      {active ? (
        <div key={active.trialId} className="shorts-active-card">
          <ShortTrialCard
            trial={active}
            request={request}
            renderOpinions={renderOpinions}
          />
        </div>
      ) : (
        <div className="shorts-empty">
          <p role="status">
            {feed.loading
              ? '숏폼을 불러오는 중이에요.'
              : feed.message || '아직 숏폼에 올라온 재판이 없어요.'}
          </p>
          {!feed.loading && feed.message && (
            <Button size="medium" variant="secondary" onClick={feed.reload}>
              다시 시도
            </Button>
          )}
        </div>
      )}
      {hasPrevious && (
        <button
          className="shorts-arrow shorts-arrow-prev"
          type="button"
          aria-label="이전 재판"
          disabled={feed.paging}
          onClick={() => void carousel.move('previous')}
        >
          <img className="ui-icon" src={previousIcon} alt="" />
        </button>
      )}
      {hasNext && (
        <button
          className="shorts-arrow shorts-arrow-next"
          type="button"
          aria-label="다음 재판"
          aria-busy={feed.paging}
          disabled={feed.paging}
          onClick={() => void carousel.move('next')}
        >
          <img className="ui-icon" src={nextIcon} alt="" />
        </button>
      )}
      {active && feed.message && (
        <p className="shorts-feed-message" role="status">
          {feed.message}
        </p>
      )}
    </section>
  )
}

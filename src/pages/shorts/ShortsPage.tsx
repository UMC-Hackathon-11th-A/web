import './ShortsPage.css'

import { useRef, type PointerEvent, type ReactNode } from 'react'
import previousIcon from '../../assets/ui/119440c878bb7b92.svg'
import nextIcon from '../../assets/ui/27a827b120222c10.svg'
import { Button } from '../../shared/components/Button'
import { ShortTrialCard, type ShortsOpinionContext } from './ShortTrialCard'
import { useShortFeed } from './useShortFeed'

interface ShortsPageProps {
  request?: typeof fetch
  renderOpinions?: (context: ShortsOpinionContext) => ReactNode
}

export function ShortsPage({
  request = fetch,
  renderOpinions,
}: ShortsPageProps) {
  const feed = useShortFeed(request)
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null)
  const active = feed.trials[feed.index]
  const previous = feed.trials[feed.index - 1]
  const next = feed.trials[feed.index + 1]
  const hasPrevious = feed.index > 0
  const hasNext =
    feed.index < feed.trials.length - 1 || Boolean(feed.nextCursor)

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'touch' || !event.isPrimary) return
    if ((event.target as Element).closest('button, a, dialog')) return
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>) {
    const start = gesture.current
    gesture.current = null
    if (!start || start.id !== event.pointerId) return
    const x = event.clientX - start.x
    const y = event.clientY - start.y
    if (Math.abs(x) < 45 || Math.abs(x) <= Math.abs(y)) return
    if (x > 0) feed.previous()
    else void feed.next()
  }

  return (
    <section
      className="shorts-page"
      aria-label="숏폼"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        gesture.current = null
      }}
    >
      {previous && (
        <div
          key={previous.trialId}
          className="shorts-neighbor"
          data-side="previous"
          data-departing={feed.direction === 'next'}
          aria-hidden="true"
        >
          {previous.title}
        </div>
      )}
      {hasNext && (
        <div
          key={next?.trialId ?? 'next-page'}
          className="shorts-neighbor"
          data-side="next"
          data-departing={feed.direction === 'previous'}
          aria-hidden="true"
        >
          {next?.title}
        </div>
      )}
      {active ? (
        <div
          key={active.trialId}
          className="shorts-active-card"
          data-direction={feed.direction}
        >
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
          onClick={feed.previous}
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
          onClick={() => void feed.next()}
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

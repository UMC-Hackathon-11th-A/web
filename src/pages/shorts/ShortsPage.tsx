import { useEffect, useEffectEvent, useState, type ReactNode } from 'react'
import previousIcon from '../../assets/ui/119440c878bb7b92.svg'
import nextIcon from '../../assets/ui/27a827b120222c10.svg'
import { Button } from '../../shared/components/Button'
import { ScreenSkeleton } from '../../shared/components/ScreenSkeleton'
import { getShortPreviewResource, type ShortTrial } from '../../features/feed/api/shortsApi'
import {
  ShortTrialCard,
  type ShortsOpinionContext,
} from '../../features/feed/components/ShortTrialCard'
import { ShortsOpinionPanel } from '../../features/feed/components/ShortsOpinionPanel'
import { useShortCarousel } from '../../features/feed/hooks/useShortCarousel'
import { useShortFeed } from '../../features/feed/hooks/useShortFeed'
import { OpinionArea } from '../../features/opinion/components/OpinionArea'
import { subscribeDesktopChange, useDesktop } from '../../shared/hooks/useDesktop'
import { cn } from '../../shared/utils/cn'

const ARROW_CLASS =
  'absolute top-1/2 z-2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-ui-soft bg-white p-0 shadow-[0_2px_8px_#0000001f] disabled:cursor-wait disabled:opacity-60'

interface ShortsPageProps {
  request?: typeof fetch
  renderOpinions?: (context: ShortsOpinionContext) => ReactNode
}

const SETTLING_CLASS =
  'group-data-settling/stage:duration-[var(--shorts-slide-time)] group-data-settling/stage:ease-[cubic-bezier(0.22,0.7,0.23,1)] motion-reduce:group-data-settling/stage:transition-none'

// 전환 양 끝에서는 깊이를 0으로 맞춰 미리보기와 실제 카드가 같은 크기로 교체되게 한다.
const NEIGHBOR_DEPTH = [
  '[--depth:calc(4_*_var(--shorts-progress)_*_(1_-_var(--shorts-progress)))]',
  'motion-safe:[transform:perspective(900px)_translate3d(0,calc(10px_*_var(--depth)),calc(-48px_*_var(--depth)))_rotateY(calc(var(--angle)_*_var(--depth)))_scale(calc(1_-_0.06_*_var(--depth)))]',
].join(' ')

const NEIGHBOR_SIDE_CLASS = {
  previous: '[--peek-offset:calc(-100%_-_var(--shorts-card-gap))] [--angle:9deg] group-data-[direction=previous]/stage:[--shorts-progress:var(--shorts-travel)]',
  next: '[--peek-offset:calc(100%_+_var(--shorts-card-gap))] [--angle:-9deg] group-data-[direction=next]/stage:[--shorts-progress:var(--shorts-travel)]',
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
      className={cn(
        'pointer-events-none absolute top-4 bottom-[22px] left-6 box-border flex w-[calc(100%-48px)] overflow-hidden rounded-[20px] bg-white',
        'translate-x-[calc(var(--peek-offset)_+_var(--shorts-drag-x,0px))] group-data-settling/stage:transition-[translate,--shorts-progress]',
        NEIGHBOR_DEPTH,
        NEIGHBOR_SIDE_CLASS[side],
        SETTLING_CLASS,
      )}
      aria-hidden="true"
      inert
    >
      {trial && (
        <ShortTrialCard
          key={trial.trialId}
          trial={trial}
          request={request}
          className={cn(
            'invisible h-full',
            side === 'previous'
              ? 'group-data-[direction=previous]/stage:visible'
              : 'group-data-[direction=next]/stage:visible',
          )}
          preview
        />
      )}
    </div>
  )
}

export function ShortsPage({
  request = fetch,
  renderOpinions,
}: ShortsPageProps) {
  const feed = useShortFeed(request)
  const isDesktop = useDesktop()
  const [panelOpen, setPanelOpen] = useState(false)
  const [opinionTarget, setOpinionTarget] = useState<HTMLDivElement | null>(null)
  const showPanel = isDesktop && panelOpen
  useEffect(() => subscribeDesktopChange(() => setPanelOpen(false)), [])

  const active = feed.trials[feed.index]
  const previous = feed.trials[feed.index - 1]
  const next = feed.trials[feed.index + 1]
  const afterNext = feed.trials[feed.index + 2]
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

  const handleArrowKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.repeat ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    if (event.target instanceof Element &&
        event.target.closest('input, textarea, select, [contenteditable], [role="textbox"], dialog')) return

    event.preventDefault()
    void carousel.move(event.key === 'ArrowLeft' ? 'previous' : 'next')
  })

  useEffect(() => {
    if (!isDesktop) return
    window.addEventListener('keydown', handleArrowKey)
    return () => window.removeEventListener('keydown', handleArrowKey)
  }, [isDesktop])

  const nextId = next?.trialId
  const afterNextId = afterNext?.trialId
  useEffect(() => {
    if (nextId !== undefined) void getShortPreviewResource(nextId).load(request)
    if (afterNextId !== undefined) void getShortPreviewResource(afterNextId).load(request)
  }, [afterNextId, nextId, request])

  if (feed.loading) return <ScreenSkeleton screen="shorts" />

  function closePanel() {
    setPanelOpen(false)
    carousel.stageRef.current?.querySelector<HTMLButtonElement>('[aria-controls="shorts-opinions"]')?.focus()
  }

  const stage = (
    <section
      className="group/stage relative box-border flex min-h-[410px] w-full min-w-0 flex-1 touch-pan-y items-stretch overflow-clip bg-ui-border px-6 pt-4 pb-[22px] [--shorts-card-gap:12px] data-dragging:cursor-grabbing data-dragging:select-none"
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
        <div
          key={active.trialId}
          data-active-card
          className={cn(
            'relative z-1 flex w-full min-w-0 [transform:translateX(var(--shorts-drag-x,0px))] group-data-settling/stage:transition-[transform]',
            SETTLING_CLASS,
          )}
        >
          <ShortTrialCard
            trial={active}
            request={request}
            opinionTarget={opinionTarget}
            onTogglePanel={isDesktop ? () => setPanelOpen((open) => !open) : undefined}
            renderOpinions={renderOpinions ?? ((context) => (
              <OpinionArea {...context} request={request} />
            ))}
          />
        </div>
      ) : (
        <div className="grid w-full gap-2 self-center justify-items-center rounded-[20px] bg-white p-5 text-center text-[14px] text-ui-muted">
          <p role="status" className="m-0">
            {feed.message || '아직 숏폼에 올라온 재판이 없어요.'}
          </p>
          {feed.message && (
            <Button size="medium" variant="secondary" onClick={feed.reload}>
              다시 시도
            </Button>
          )}
        </div>
      )}
      {hasPrevious && (
        <button
          className={cn(ARROW_CLASS, 'left-2')}
          type="button"
          aria-label="이전 재판"
          onClick={() => void carousel.move('previous')}
        >
          <img className="block flex-none" src={previousIcon} alt="" />
        </button>
      )}
      {hasNext && (
        <button
          className={cn(ARROW_CLASS, 'right-2')}
          type="button"
          aria-label="다음 재판"
          aria-busy={feed.paging && !next}
          onClick={() => void carousel.move('next')}
        >
          <img className="block flex-none" src={nextIcon} alt="" />
        </button>
      )}
      {active && feed.message && (
        <p
          className="absolute inset-x-11 top-auto bottom-3 z-2 m-0 rounded-[8px] bg-white px-2.5 py-1.5 text-center text-[14px] text-ui-muted"
          role="status"
        >
          {feed.message}
        </p>
      )}
    </section>
  )

  return (
    <div className={cn(
      'relative right-0 mx-auto flex w-full max-w-[600px] min-w-0 flex-1 [--panel-width:clamp(288px,28vw,400px)] motion-safe:transition-[right] motion-safe:duration-200',
      showPanel && active && 'right-[max(0px,calc(340px_+_var(--panel-width)_-_50%))]',
    )}>
      {stage}
      {showPanel && active && (
        <ShortsOpinionPanel trialId={active.trialId} onTarget={setOpinionTarget} onClose={closePanel} />
      )}
    </div>
  )
}

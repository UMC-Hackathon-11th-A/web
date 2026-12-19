import { useLayoutEffect, useRef, type PointerEvent } from 'react'

type Direction = 'previous' | 'next'

interface CarouselOptions {
  activeId?: number
  hasPrevious: boolean
  hasNext: boolean
  nextIsLoaded: boolean
  loadNext: () => Promise<boolean>
  previous: () => void
  next: () => void
}

interface Gesture {
  pointerId: number
  x: number
  y: number
  travel: number
  dragging: boolean
}

const SLIDE_MS = 420
function slideDistance(stage: HTMLElement) {
  const gap = Number.parseFloat(
    getComputedStyle(stage).getPropertyValue('--shorts-card-gap'),
  )
  return (
    (stage.querySelector('[data-active-card]')?.clientWidth ??
      stage.clientWidth) + gap
  )
}

function positionCards(stage: HTMLElement, x: number, travel: number) {
  if (x !== 0) stage.dataset.direction = x > 0 ? 'previous' : 'next'
  else if (!stage.dataset.settling) delete stage.dataset.direction
  stage.style.setProperty('--shorts-drag-x', x + 'px')
  stage.style.setProperty(
    '--shorts-progress-previous',
    String(Math.max(0, x / travel)),
  )
  stage.style.setProperty(
    '--shorts-progress-next',
    String(Math.max(0, -x / travel)),
  )
}

export function useShortCarousel(options: CarouselOptions) {
  const stageRef = useRef<HTMLElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const offset = useRef(0)
  const busy = useRef(false)
  const releaseTransition = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    gesture.current = null
    offset.current = 0
    busy.current = false
    delete stage.dataset.dragging
    delete stage.dataset.settling
    delete stage.dataset.moving
    positionCards(stage, 0, 1)

    return () => {
      releaseTransition.current?.()
      releaseTransition.current = null
    }
  }, [options.activeId])

  function glide(
    stage: HTMLElement,
    target: number,
    travel: number,
    complete: () => void,
  ) {
    const skipMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (skipMotion || offset.current === target) {
      positionCards(stage, target, travel)
      offset.current = target
      complete()
      return
    }

    stage.style.setProperty('--shorts-slide-time', SLIDE_MS + 'ms')
    stage.dataset.settling = 'true'

    function cleanup() {
      stage.removeEventListener('transitionend', handleEnd)
      window.clearTimeout(timeout)
    }

    function finish() {
      cleanup()
      releaseTransition.current = null
      complete()
    }

    function handleEnd(event: TransitionEvent) {
      if (
        event.propertyName === 'transform' &&
        event.target === stage.querySelector('[data-active-card]')
      )
        finish()
    }

    const timeout = window.setTimeout(finish, SLIDE_MS + 64)
    stage.addEventListener('transitionend', handleEnd)
    releaseTransition.current = cleanup
    positionCards(stage, target, travel)
    offset.current = target
  }

  function returnToCenter(stage: HTMLElement, travel: number) {
    busy.current = true
    glide(stage, 0, travel, () => {
      delete stage.dataset.direction
      delete stage.dataset.settling
      delete stage.dataset.moving
      busy.current = false
    })
  }

  async function move(direction: Direction) {
    const stage = stageRef.current
    if (!stage || busy.current || gesture.current) return
    if (direction === 'previous' ? !options.hasPrevious : !options.hasNext)
      return

    busy.current = true
    const travel = slideDistance(stage)
    stage.dataset.moving = 'true'
    if (direction === 'next' && !options.nextIsLoaded) {
      const loaded = await options.loadNext()
      if (!stage.isConnected) return
      if (!loaded) {
        returnToCenter(stage, travel)
        return
      }
      if (options.activeId === undefined) {
        delete stage.dataset.moving
        busy.current = false
        return
      }
    }

    glide(stage, direction === 'previous' ? travel : -travel, travel, () => {
      if (direction === 'previous') options.previous()
      else options.next()
    })
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      busy.current ||
      gesture.current ||
      options.activeId === undefined
    )
      return
    if (
      !(event.target instanceof Element) ||
      event.target.closest('button, a, dialog')
    )
      return
    if (event.pointerType === 'mouse') event.preventDefault()
    gesture.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      travel: slideDistance(event.currentTarget),
      dragging: false,
    }
  }

  function dragOffset(delta: number, travel: number) {
    const canMove = delta > 0 ? options.hasPrevious : options.hasNext
    return (
      Math.sign(delta) * Math.min(Math.abs(delta) * (canMove ? 1 : 0.2), travel)
    )
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const start = gesture.current
    if (!start || start.pointerId !== event.pointerId) return
    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y

    if (!start.dragging) {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 8) return
      if (Math.abs(deltaY) >= Math.abs(deltaX)) {
        gesture.current = null
        return
      }
      start.dragging = true
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.dataset.dragging = 'true'
    }

    offset.current = dragOffset(deltaX, start.travel)
    positionCards(event.currentTarget, offset.current, start.travel)
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>) {
    const start = gesture.current
    if (!start || start.pointerId !== event.pointerId) return
    gesture.current = null
    if (!start.dragging) return
    delete event.currentTarget.dataset.dragging

    const distance = offset.current
    const threshold = Math.min(96, start.travel * 0.23)
    if (distance >= threshold && options.hasPrevious) void move('previous')
    else if (distance <= -threshold && options.hasNext) void move('next')
    else returnToCenter(event.currentTarget, start.travel)
  }

  function cancelGesture(event: PointerEvent<HTMLElement>) {
    if (
      event.type === 'lostpointercapture' &&
      event.target !== event.currentTarget
    )
      return
    const start = gesture.current
    if (!start || start.pointerId !== event.pointerId) return
    gesture.current = null
    if (!start.dragging) return

    delete event.currentTarget.dataset.dragging
    returnToCenter(event.currentTarget, start.travel)
  }

  return {
    stageRef,
    move,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    cancelGesture,
  }
}

import './HomePage.css'

import { useEffect, useState } from 'react'
import { Button } from '../../shared/components/Button'
import { SectionHeader } from '../../shared/components/SectionHeader'
import { TrialCard } from '../../features/court/components/TrialCard'
import { getHotTrials } from './hotTrials'

type HomeFeed = Awaited<ReturnType<typeof getHotTrials>> | { status: 'loading' }

export function HomePage({ request }: { request?: typeof fetch }) {
  const [feed, setFeed] = useState<HomeFeed>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getHotTrials(controller.signal, request)
      .then((result) => {
        if (!controller.signal.aborted) setFeed(result)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFeed({ status: 'failed' })
      })

    return () => controller.abort()
  }, [attempt, request])

  function handleRetry() {
    setFeed({ status: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  return (
    <section className="home-feed" aria-label="인기 게시물">
      <SectionHeader>
        <span className="home-feed-heading-mobile">인기 게시물</span>
        <span className="home-feed-heading-wide">지금 뜨거운 재판</span>
      </SectionHeader>
      {feed.status === 'loading' && (
        <p role="status" className="home-feed-status">
          인기 게시물을 불러오는 중이에요.
        </p>
      )}
      {feed.status === 'unauthorized' && (
        <p role="status" className="home-feed-status">
          인기 게시물을 보려면 로그인해 주세요.
        </p>
      )}
      {feed.status === 'failed' && (
        <div className="home-feed-error">
          <p role="status" className="home-feed-status">
            인기 게시물을 불러오지 못했어요.
          </p>
          <Button variant="secondary" size="medium" onClick={handleRetry}>
            다시 시도
          </Button>
        </div>
      )}
      {feed.status === 'loaded' &&
        (feed.trials.length === 0 ? (
          <p role="status" className="home-feed-status">
            아직 인기 게시물이 없어요.
          </p>
        ) : (
          <ul className="home-feed-list">
            {feed.trials.map((trial) => (
              <li key={trial.trialId}>
                <TrialCard trial={trial} />
              </li>
            ))}
          </ul>
        ))}
    </section>
  )
}

import { useEffect, useState } from 'react'
import { TrialCard } from '../../features/court/components/TrialCard'
import { getHotTrials } from '../../features/feed/api/hotTrials'
import { SectionHeader } from '../../shared/components/SectionHeader'
import {
  RetryMessage,
  StatusMessage,
} from '../../shared/components/StatusMessage'

type HomeFeed = Awaited<ReturnType<typeof getHotTrials>> | { status: 'loading' }

export function HomePage({ request }: { request?: typeof fetch }) {
  const [feed, setFeed] = useState<HomeFeed>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    queueMicrotask(() => {
      if (controller.signal.aborted) return
      void getHotTrials(controller.signal, request)
        .then((result) => {
          if (!controller.signal.aborted) setFeed(result)
        })
        .catch(() => {
          if (!controller.signal.aborted) setFeed({ status: 'failed' })
        })
    })

    return () => controller.abort()
  }, [attempt, request])

  function handleRetry() {
    setFeed({ status: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  return (
    <section className="pt-6 pb-2.5" aria-label="인기 게시물">
      <SectionHeader>
        <span className="min-[600px]:hidden">인기 게시물</span>
        <span className="hidden min-[600px]:inline">지금 뜨거운 재판</span>
      </SectionHeader>
      {feed.status === 'loading' && (
        <StatusMessage>인기 게시물을 불러오는 중이에요.</StatusMessage>
      )}
      {feed.status === 'unauthorized' && (
        <StatusMessage>인기 게시물을 보려면 로그인해 주세요.</StatusMessage>
      )}
      {feed.status === 'failed' && (
        <RetryMessage onRetry={handleRetry}>
          인기 게시물을 불러오지 못했어요.
        </RetryMessage>
      )}
      {feed.status === 'loaded' &&
        (feed.trials.length === 0 ? (
          <StatusMessage>아직 인기 게시물이 없어요.</StatusMessage>
        ) : (
          <ul className="m-0 mt-4 grid list-none gap-2 p-0">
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

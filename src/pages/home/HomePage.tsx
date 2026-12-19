import { TrialCard } from '../../features/court/components/TrialCard'
import { hotTrialsResource } from '../../features/feed/api/hotTrials'
import { HomeFeedSkeleton } from '../../features/feed/components/HomeFeedSkeleton'
import { SectionHeader } from '../../shared/components/SectionHeader'
import {
  RetryMessage,
  StatusMessage,
} from '../../shared/components/StatusMessage'
import { useTabResource } from '../../shared/hooks/useTabResource'

export function HomePage({ request = fetch }: { request?: typeof fetch }) {
  const { state, retry } = useTabResource(hotTrialsResource, request)
  const feed = state.status === 'loaded' ? state.data : state

  return (
    <section className="pt-6 pb-2.5" aria-label="인기 게시물">
      <SectionHeader>
        <span className="min-[600px]:hidden">인기 게시물</span>
        <span className="hidden min-[600px]:inline">지금 뜨거운 재판</span>
      </SectionHeader>
      {feed.status === 'loading' && <HomeFeedSkeleton />}
      {feed.status === 'unauthorized' && (
        <StatusMessage>인기 게시물을 보려면 로그인해 주세요.</StatusMessage>
      )}
      {feed.status === 'failed' && (
        <RetryMessage onRetry={retry}>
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

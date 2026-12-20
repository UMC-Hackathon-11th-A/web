import { useCallback, useState } from 'react'
import { TAB_ROUTES } from '../../app/routes/routes'
import { TrialCard } from '../../features/court/components/TrialCard'
import { getMyActivity } from '../../features/mypage/api/myApi'
import { MyOpinionRow } from '../../features/mypage/components/MyOpinionRow'
import { useMyData } from '../../features/mypage/hooks/useMyData'
import type { MyActivity } from '../../features/mypage/types/mypage'
import { authFetch } from '../../shared/api/authFetch'
import { createSessionCache } from '../../shared/api/sessionCache'
import { Button } from '../../shared/components/Button'
import { PageHeader } from '../../shared/components/PageHeader'
import { ScreenSkeleton } from '../../shared/components/ScreenSkeleton'
import { navigateTo } from '../../shared/utils/navigation'
import { RetryMessage, StatusMessage } from '../../shared/components/StatusMessage'

const TITLES: Record<MyActivity, string> = {
  trials: '내가 쓴 글',
  opinions: '내가 쓴 댓글',
  votes: '내 투표 목록',
  'liked-opinions': '좋아요 목록',
}

const EMPTY_MESSAGES: Record<MyActivity, string> = {
  trials: '작성한 글이 없어요.',
  opinions: '작성한 댓글이 없어요.',
  votes: '아직 투표한 글이 없어요.',
  'liked-opinions': '좋아요한 댓글이 없어요.',
}

const activityCache = createSessionCache<string, Awaited<ReturnType<typeof getMyActivity>>>()

export function MyActivityPage({
  activity,
  request = authFetch,
  embedded = false,
}: {
  activity: MyActivity
  request?: typeof fetch
  embedded?: boolean
}) {
  const [page, setPage] = useState(0)
  const load = useCallback(
    (signal: AbortSignal) => getMyActivity(activity, page, signal, request),
    [activity, page, request],
  )
  const { state, retry } = useMyData(load, {
    key: activity + ':' + page,
    request,
    cache: activity === 'votes' ? undefined : activityCache,
  })

  function handlePageChange(nextPage: number) {
    setPage(nextPage)
  }

  return (
    <section className="pb-5" aria-label={TITLES[activity]}>
      {!embedded && <PageHeader title={TITLES[activity]} onBack={() => navigateTo(TAB_ROUTES.my)} />}
      {state.status === 'loading' && <ScreenSkeleton screen="feed" label="내 활동 목록 불러오는 중" />}
      {state.status === 'failed' && <RetryMessage onRetry={retry}>목록을 불러오지 못했어요.</RetryMessage>}
      {state.status === 'loaded' && renderActivity(state.data, handlePageChange, embedded)}
    </section>
  )
}

function renderActivity(
  data: Awaited<ReturnType<typeof getMyActivity>>,
  onPageChange: (page: number) => void,
  embedded: boolean,
) {
  return (
    <>
      <p className="m-0 text-[13px]/[20px] text-ui-muted">총 {data.totalElements.toLocaleString('ko-KR')}개</p>
      {data.content.length === 0 ? (
        <StatusMessage>{data.page === 0 ? EMPTY_MESSAGES[data.activity] : '이 페이지에는 항목이 없어요.'}</StatusMessage>
      ) : (
        <ul className={embedded ? 'm-0 mt-4 grid list-none gap-2 p-0' : 'm-0 mt-2 list-none p-0'}>
          {data.activity === 'trials' || data.activity === 'votes'
            ? data.content.map((trial) => (
              <li key={trial.trialId}><TrialCard trial={trial} showAuthor={data.activity === 'votes'} /></li>
            ))
            : data.content.map((opinion) => (
              <li key={opinion.opinionId}><MyOpinionRow opinion={opinion} /></li>
            ))}
        </ul>
      )}
      {(data.page > 0 || data.hasNext) && (
        <nav aria-label="목록 페이지" className="mt-4 flex justify-center gap-2">
          <Button size="medium" variant="secondary" disabled={data.page === 0} onClick={() => onPageChange(data.page - 1)}>
            이전
          </Button>
          <Button size="medium" variant="secondary" disabled={!data.hasNext} onClick={() => onPageChange(data.page + 1)}>
            다음
          </Button>
        </nav>
      )}
    </>
  )
}

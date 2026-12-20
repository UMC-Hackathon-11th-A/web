import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import eye from '../../assets/ui/9dfb6f2286901d1b.svg'
import opinion from '../../assets/ui/6b4bc282624b5feb.svg'
import { TrialDetailSkeleton } from '../../features/court/components/TrialDetailSkeleton'
import { getShortDetail, ShortsRequestError, submitShortVote, type ShortDetail, type ShortOption } from '../../features/feed/api/shortsApi'
import { authFetch } from '../../shared/api/authFetch'
import { ResultBar } from '../../shared/components/ResultBar'
import { Spinner } from '../../shared/components/Spinner'
import { RetryMessage } from '../../shared/components/StatusMessage'
import { VoteOption } from '../../shared/components/VoteOption'

export interface TrialOpinionContext {
  trialId: number
  voted: boolean
  options: readonly Pick<ShortOption, 'optionId' | 'label'>[]
  onOpinionCountChange: (count: number) => void
}

interface TrialDetailPageProps {
  trialId: number
  request?: typeof fetch
  renderOpinions?: (context: TrialOpinionContext) => ReactNode
}

export function TrialDetailPage({ trialId, request = authFetch, renderOpinions }: TrialDetailPageProps) {
  const [detail, setDetail] = useState<ShortDetail | null>(null)
  const [loadError, setLoadError] = useState('')
  const [voteError, setVoteError] = useState('')
  const [pendingOptionId, setPendingOptionId] = useState<number | null>(null)
  const [attempt, setAttempt] = useState(0)
  const voteRequest = useRef<AbortController | null>(null)
  const handleOpinionCountChange = useCallback((opinionCount: number) => {
    setDetail((current) => current && current.opinionCount !== opinionCount
      ? { ...current, opinionCount }
      : current)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(() => {
      if (controller.signal.aborted) return
      getShortDetail(trialId, controller.signal, request)
        .then((data) => { if (!controller.signal.aborted) setDetail(data) })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return
          setLoadError(error instanceof ShortsRequestError && error.status === 404
            ? '존재하지 않는 재판이에요.'
            : '재판을 불러오지 못했어요.')
        })
    })
    return () => {
      controller.abort()
      voteRequest.current?.abort()
      voteRequest.current = null
    }
  }, [trialId, request, attempt])

  async function handleVote(optionId: number) {
    if (!detail || detail.voted || voteRequest.current) return
    const controller = new AbortController()
    voteRequest.current = controller
    setPendingOptionId(optionId)
    setVoteError('')
    try {
      const result = await submitShortVote(trialId, optionId, controller.signal, request)
      if (controller.signal.aborted) return
      setDetail((current) => current && ({
        ...current,
        voted: true,
        myOptionId: result.myOptionId,
        voteCount: result.voteCount,
        options: current.options.map((option) =>
          result.options.find((updated) => updated.optionId === option.optionId) ?? option),
      }))
    } catch (error) {
      if (controller.signal.aborted) return
      setVoteError(error instanceof ShortsRequestError && error.status === 409
        ? '이미 투표했어요. 화면을 다시 불러와 결과를 확인해 주세요.'
        : '투표하지 못했어요. 다시 시도해 주세요.')
    } finally {
      if (voteRequest.current === controller) {
        voteRequest.current = null
        setPendingOptionId(null)
      }
    }
  }

  function reload() {
    setDetail(null)
    setLoadError('')
    setVoteError('')
    setAttempt((value) => value + 1)
  }

  if (loadError) return <RetryMessage onRetry={reload}>{loadError}</RetryMessage>
  if (!detail) return <TrialDetailSkeleton />

  return (
    <article className="pb-8" aria-label="재판 상세">
      <header className="border-b border-ui-soft pt-4 pb-4">
        <h1 className="m-0 text-[22px]/[30px] font-bold break-words text-ui-strong">{detail.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]/[18px] font-medium text-ui-subtle">
          <span className="inline-flex items-center gap-1">
            <span className="font-medium text-ui-muted">{detail.categoryName}</span>
            <span aria-hidden="true">·</span>
            {detail.authorNickname}
          </span>
          <span className="inline-flex items-center gap-1"><img className="size-4" src={eye} alt="조회" />{detail.viewCount.toLocaleString('ko-KR')}</span>
          {detail.opinionCount !== undefined && (
            <span className="inline-flex items-center gap-1">
              <img className="size-4" src={opinion} alt="의견" />
              {detail.opinionCount.toLocaleString('ko-KR')}
            </span>
          )}
        </div>
      </header>
      <p className="my-0 pt-4 pb-6 text-[16px]/[24px] whitespace-pre-wrap break-words">{detail.body}</p>
      <section aria-label={detail.voted ? '투표 결과' : '투표 선택지'} className="grid gap-2 pt-2 pb-6">
        {detail.options.map((option, index) => detail.voted ? (
          <ResultBar key={option.optionId} label={String.fromCharCode(65 + index) + '. ' + option.label}
            percent={option.voteRatio ?? 0} mine={detail.myOptionId === option.optionId} />
        ) : (
          <VoteOption
            className="gap-1.5 px-4 text-[13px]/[20px] font-bold"
            key={option.optionId}
            marker={String.fromCharCode(65 + index) + '.'}
            disabled={pendingOptionId !== null}
            onClick={() => void handleVote(option.optionId)}
          >
            {pendingOptionId === option.optionId ? <Spinner label="투표 중">{option.label}</Spinner> : option.label}
          </VoteOption>
        ))}
        {detail.voted && <p className="m-0 mt-1 text-[12px] text-ui-subtle">응답 {detail.voteCount.toLocaleString('ko-KR')}개</p>}
        {voteError && <p role="alert" className="m-0 text-sm text-ui-danger">{voteError}</p>}
        {voteError.includes('이미 투표') && <button type="button" className="justify-self-start" onClick={reload}>결과 다시 불러오기</button>}
      </section>
      <section className="border-t border-ui-soft pt-2.5" aria-label="의견">
        {renderOpinions?.({
          trialId,
          voted: detail.voted,
          options: detail.options,
          onOpinionCountChange: handleOpinionCountChange,
        }) ?? (
          detail.voted && <p className="text-sm text-ui-subtle">의견 기능을 준비 중이에요.</p>
        )}
      </section>
    </article>
  )
}

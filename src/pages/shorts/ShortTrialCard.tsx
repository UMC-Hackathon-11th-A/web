import { useEffect, useRef, useState, type ReactNode } from 'react'
import eye from '../../assets/ui/62850f6aab5fac70.svg'
import opinions from '../../assets/ui/7e17af63d2340191.svg'
import { Button } from '../../shared/components/Button'
import { ResultBar } from '../../shared/components/ResultBar'
import { ShortformAction } from '../../shared/components/ShortformAction'
import { VoteOption } from '../../shared/components/VoteOption'
import { VsVote } from '../../shared/components/VsVote'
import {
  getShortDetail,
  shortErrorMessage,
  ShortsRequestError,
  submitShortVote,
  type ShortDetail,
  type ShortOption,
  type ShortTrial,
} from './shortsApi'

export interface ShortsOpinionContext {
  trialId: number
  voted: boolean
  options: readonly Pick<ShortOption, 'optionId' | 'label'>[]
}

interface ShortTrialCardProps {
  trial: ShortTrial
  request: typeof fetch
  renderOpinions?: (context: ShortsOpinionContext) => ReactNode
}

function VoteRows({
  detail,
  disabled,
  onVote,
}: {
  detail: ShortDetail
  disabled: boolean
  onVote: (id: number) => void
}) {
  return (
    <div className="shorts-vote-rows">
      {detail.options.map((option, index) =>
        detail.voted ? (
          <ResultBar
            key={option.optionId}
            label={option.label}
            percent={option.voteRatio ?? 0}
            mine={detail.myOptionId === option.optionId}
          />
        ) : (
          <VoteOption
            key={option.optionId}
            marker={String.fromCharCode(65 + index) + '.'}
            disabled={disabled}
            onClick={() => onVote(option.optionId)}
          >
            {option.label}
          </VoteOption>
        ),
      )}
    </div>
  )
}

export function ShortTrialCard({
  trial,
  request,
  renderOpinions,
}: ShortTrialCardProps) {
  const [detail, setDetail] = useState<ShortDetail | null>(null)
  const [detailError, setDetailError] = useState('')
  const [voteError, setVoteError] = useState('')
  const [voting, setVoting] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const voteRequest = useRef<AbortController | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDetail() {
      try {
        const result = await getShortDetail(
          trial.trialId,
          controller.signal,
          request,
        )
        if (!controller.signal.aborted) setDetail(result)
      } catch (error) {
        if (!controller.signal.aborted) {
          setDetailError(
            shortErrorMessage(error, '재판 본문을 불러오지 못했어요.'),
          )
        }
      }
    }

    queueMicrotask(() => {
      if (!controller.signal.aborted) void loadDetail()
    })

    return () => {
      controller.abort()
      voteRequest.current?.abort()
      voteRequest.current = null
    }
  }, [trial.trialId, request, attempt])

  async function handleVote(optionId: number) {
    if (!detail || detail.voted || voteRequest.current) return
    setVoteError('')
    setVoting(true)
    const controller = new AbortController()
    voteRequest.current = controller

    try {
      const result = await submitShortVote(
        trial.trialId,
        optionId,
        controller.signal,
        request,
      )
      if (controller.signal.aborted) return
      setDetail({
        ...detail,
        voted: true,
        myOptionId: result.myOptionId,
        voteCount: result.voteCount,
        options: detail.options.map(
          (option) =>
            result.options.find(
              (updated) => updated.optionId === option.optionId,
            ) ?? option,
        ),
      })
    } catch (error) {
      if (controller.signal.aborted) return
      const fallback =
        error instanceof ShortsRequestError && error.status === 409
          ? '이미 투표했어요. 화면을 다시 열어 판세를 확인해 주세요.'
          : '투표하지 못했어요. 다시 시도해 주세요.'
      setVoteError(shortErrorMessage(error, fallback))
    } finally {
      if (voteRequest.current === controller) {
        voteRequest.current = null
        setVoting(false)
      }
    }
  }

  function retryDetail() {
    setDetailError('')
    setAttempt((value) => value + 1)
  }

  const options = detail?.options ?? []
  const [first, second] = options
  const selectedIndex =
    detail?.myOptionId === first?.optionId
      ? 0
      : detail?.myOptionId === second?.optionId
        ? 1
        : undefined
  const content = detail ?? trial

  return (
    <article className="shorts-card">
      <header className="shorts-card-header">
        <h1>{content.title}</h1>
        <div className="shorts-card-meta">
          <span className="shorts-category">{content.categoryName}</span>
          <span aria-hidden="true">·</span>
          <span>{content.authorNickname}</span>
          <span className="shorts-stat">
            <img className="ui-icon" src={eye} alt="조회" />
            {content.viewCount.toLocaleString('ko-KR')}
          </span>
          <span className="shorts-stat">
            <img className="ui-icon" src={opinions} alt="의견" />
            {trial.opinionCount.toLocaleString('ko-KR')}
          </span>
        </div>
      </header>
      <div className="shorts-body">
        {detailError ? (
          <div className="shorts-status">
            <p role="status">{detailError}</p>
            <Button size="medium" variant="secondary" onClick={retryDetail}>
              다시 시도
            </Button>
          </div>
        ) : (
          <p>{detail?.body ?? trial.contentPreview}</p>
        )}
      </div>
      <footer className="shorts-card-footer">
        {detail && options.length === 2 ? (
          <VsVote
            options={[
              { label: first.label, percent: first.voteRatio ?? undefined },
              { label: second.label, percent: second.voteRatio ?? undefined },
            ]}
            showResult={detail.voted}
            selectedIndex={selectedIndex}
            disabled={voting}
            onVote={(index) => void handleVote(options[index].optionId)}
          />
        ) : detail && options.length > 0 ? (
          <VoteRows
            detail={detail}
            disabled={voting}
            onVote={(id) => void handleVote(id)}
          />
        ) : !detailError ? (
          <p role="status" className="shorts-status">
            재판을 불러오는 중이에요.
          </p>
        ) : null}
        {voteError && (
          <p role="status" className="shorts-status">
            {voteError}
          </p>
        )}
      </footer>
      <ShortformAction
        className="shorts-opinion-trigger"
        label="의견 보기"
        disabled={!detail}
        title={'의견 ' + trial.opinionCount + '개'}
        onClick={() => dialogRef.current?.showModal()}
      />
      <dialog
        ref={dialogRef}
        className="shorts-opinion-dialog"
        aria-label="의견"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="shorts-opinion-sheet">
          <header className="shorts-opinion-header">
            <h2>의견</h2>
            <Button
              size="medium"
              variant="ghost"
              onClick={() => dialogRef.current?.close()}
            >
              닫기
            </Button>
          </header>
          {detail && (
            <>
              <VoteRows
                detail={detail}
                disabled={voting}
                onVote={(id) => void handleVote(id)}
              />
              {voteError && (
                <p role="status" className="shorts-status">
                  {voteError}
                </p>
              )}
              {detail.voted ? (
                (renderOpinions?.({
                  trialId: trial.trialId,
                  voted: detail.voted,
                  options,
                }) ?? (
                  <p role="status" className="shorts-status">
                    의견 목록 연결을 준비 중이에요.
                  </p>
                ))
              ) : (
                <p role="status" className="shorts-status">
                  투표하면 의견을 볼 수 있어요.
                </p>
              )}
            </>
          )}
        </div>
      </dialog>
    </article>
  )
}

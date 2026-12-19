import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import eye from '../../../assets/ui/62850f6aab5fac70.svg'
import opinions from '../../../assets/ui/7e17af63d2340191.svg'
import { ShortCardSkeleton } from '../../../shared/components/ShortCardSkeleton'
import { Button } from '../../../shared/components/Button'
import { ResultBar } from '../../../shared/components/ResultBar'
import { SHEET_CLASS } from '../../../shared/components/sheetStyles'
import { ShortformAction } from '../../../shared/components/ShortformAction'
import { VoteOption } from '../../../shared/components/VoteOption'
import { VsVote } from '../../../shared/components/VsVote'
import { createSessionCache } from '../../../shared/api/sessionCache'
import { getResourceSession } from '../../../shared/api/tabResource'
import { useTabResource } from '../../../shared/hooks/useTabResource'
import { cn } from '../../../shared/utils/cn'
import { ShortsSheetHandle } from './ShortsSheetHandle'
import {
  getShortDetail,
  getShortPreviewResource,
  shortErrorMessage,
  ShortsRequestError,
  submitShortVote,
  type ShortDetail,
  type ShortOption,
  type ShortTrial,
} from '../api/shortsApi'

export interface ShortsOpinionContext {
  trialId: number
  voted: boolean
  options: readonly Pick<ShortOption, 'optionId' | 'label'>[]
}

interface ShortTrialCardProps {
  trial: ShortTrial
  request: typeof fetch
  renderOpinions?: (context: ShortsOpinionContext) => ReactNode
  opinionTarget?: HTMLDivElement | null
  onTogglePanel?: () => void
  className?: string
  preview?: boolean
}

const STATUS_CLASS = 'grid gap-2 text-[14px] text-ui-muted'
const STAT_CLASS = 'ms-1.5 flex flex-wrap items-center gap-1'
const detailCache = createSessionCache<number, ShortDetail>()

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
    <div className="grid gap-2">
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
  opinionTarget,
  onTogglePanel,
  className,
  preview = false,
}: ShortTrialCardProps) {
  const saved = detailCache.read(trial.trialId, request)
  const [activeDetail, setDetail] = useState<ShortDetail | null>(() => saved ?? null)
  const previewResource = getShortPreviewResource(trial.trialId)
  const { state: previewResult } = useTabResource(previewResource, request, false)
  const [detailError, setDetailError] = useState('')
  const previewDetail = previewResult.status === 'loaded' && !detailError ? previewResult.data : null
  const detail = (preview ? saved : activeDetail) ?? previewDetail
  const [voteError, setVoteError] = useState('')
  const [voting, setVoting] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [opinionDialog, setOpinionDialog] = useState({ open: false, opening: 0 })
  const voteRequest = useRef<AbortController | null>(null)
  const voteVersion = useRef(0)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [sheetOffset, setSheetOffset] = useState(0)
  const usesSidePanel = Boolean(onTogglePanel)

  useEffect(() => {
    if (usesSidePanel && dialogRef.current?.open) dialogRef.current.close()
  }, [usesSidePanel])

  useEffect(() => {
    if (preview) return
    const controller = new AbortController()
    const session = getResourceSession()
    const requestedAtVoteVersion = voteVersion.current

    function isCurrent() {
      return !controller.signal.aborted && session === getResourceSession() &&
        requestedAtVoteVersion === voteVersion.current
    }

    async function loadDetail() {
      try {
        const result = await getShortDetail(
          trial.trialId,
          controller.signal,
          request,
        )
        if (isCurrent()) {
          setDetail(detailCache.write(trial.trialId, request, result, session))
        }
      } catch (error) {
        if (isCurrent()) {
          if (error instanceof ShortsRequestError && error.status === 404) {
            detailCache.remove(trial.trialId, request)
            setDetail(null)
          } else if (
            detailCache.read(trial.trialId, request) ||
            previewResource.read(request).status === 'loaded'
          ) {
            return
          }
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
  }, [trial.trialId, request, attempt, preview, previewResource])

  async function handleVote(optionId: number) {
    if (preview || !detail || detail.voted || voteRequest.current) return
    setVoteError('')
    setVoting(true)
    const controller = new AbortController()
    const session = getResourceSession()
    voteRequest.current = controller

    try {
      const result = await submitShortVote(
        trial.trialId,
        optionId,
        controller.signal,
        request,
      )
      if (controller.signal.aborted || session !== getResourceSession()) return
      voteVersion.current += 1
      const updated = {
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
      }
      setDetail(detailCache.write(trial.trialId, request, updated, session))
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

  if (!detail && !detailError) return <ShortCardSkeleton className={className} showAction={false} />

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
    <article
      className={cn(
        'relative box-border grid w-full min-w-0 grid-rows-[auto_minmax(0,1fr)_auto] rounded-[20px] bg-white p-5',
        className,
      )}
    >
      <header className="border-b border-ui-soft pb-4">
        <h1 className="m-0 mb-2 inherit-font text-[22px] leading-[1.35] font-bold wrap-anywhere text-ui-strong">
          {content.title}
        </h1>
        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-ui-subtle">
          <span className="font-semibold text-ui-muted">
            {content.categoryName}
          </span>
          <span aria-hidden="true">·</span>
          <span>{content.authorNickname}</span>
          <span className={STAT_CLASS}>
            <img className="block flex-none" src={eye} alt="조회" />
            {content.viewCount.toLocaleString('ko-KR')}
          </span>
          <span className={STAT_CLASS}>
            <img className="block flex-none" src={opinions} alt="의견" />
            {trial.opinionCount.toLocaleString('ko-KR')}
          </span>
        </div>
      </header>
      <div className="box-border min-h-0 touch-pan-y overflow-y-auto overscroll-contain pt-4 pb-[18px] text-[14px] leading-[22px] wrap-anywhere whitespace-pre-wrap [mask-image:linear-gradient(black_calc(100%_-_14px),transparent)] [scrollbar-width:none]">
        {detailError ? (
          <div className={STATUS_CLASS}>
            <p role="status">{detailError}</p>
            <Button size="medium" variant="secondary" onClick={retryDetail}>
              다시 시도
            </Button>
          </div>
        ) : (
          <p>{detail?.body ?? trial.contentPreview}</p>
        )}
      </div>
      <footer className="pt-1">
        {detail && options.length === 2 ? (
          <VsVote
            options={[
              { label: first.label, percent: first.voteRatio ?? undefined, voteCount: first.voteCount ?? undefined },
              { label: second.label, percent: second.voteRatio ?? undefined, voteCount: second.voteCount ?? undefined },
            ]}
            showResult={detail.voted}
            selectedIndex={selectedIndex}
            disabled={voting}
            onVote={(index) => void handleVote(options[index].optionId)}
            className="min-h-[112px] rounded-[12px]"
          />
        ) : detail && options.length > 0 ? (
          <VoteRows
            detail={detail}
            disabled={voting}
            onVote={(id) => void handleVote(id)}
          />
        ) : null}
        {voteError && (
          <p role="status" className={STATUS_CLASS}>
            {voteError}
          </p>
        )}
      </footer>
      {!preview && (
        <ShortformAction
          className="absolute -right-1 -bottom-1 z-1 h-12 w-12 rounded-full bg-ui-primary-pale shadow-[0_2px_16px_#0000001f] group-data-dragging/stage:invisible group-data-settling/stage:invisible group-data-moving/stage:invisible [&>span]:hidden"
          label="의견 보기"
          aria-expanded={Boolean(opinionTarget) || opinionDialog.open}
          aria-controls={opinionTarget ? 'shorts-opinions' : undefined}
          disabled={!detail}
          title={'의견 ' + trial.opinionCount + '개'}
          onClick={() => {
            if (onTogglePanel) {
              onTogglePanel()
              return
            }
            const dialog = dialogRef.current
            if (!dialog || dialog.open) return

            dialog.showModal()
            setOpinionDialog(({ opening }) => ({ open: true, opening: opening + 1 }))
          }}
        />
      )}
      {opinionTarget && detail && createPortal(
        renderOpinions?.({ trialId: trial.trialId, voted: detail.voted, options }),
        opinionTarget,
      )}
      <dialog
        ref={dialogRef}
        className={SHEET_CLASS}
        style={sheetOffset > 0 ? { transform: 'translateY(' + sheetOffset + 'px)' } : undefined}
        aria-label="의견"
        onClose={(event) => {
          if (event.currentTarget.open) return
          setOpinionDialog((current) => ({ ...current, open: false }))
          setSheetOffset(0)
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        {opinionDialog.open && (
          <div className="mx-auto box-border grid min-h-[min(320px,65svh)] min-w-0 max-w-[600px] grid-cols-[minmax(0,1fr)] content-start gap-3 px-5 pt-3 pb-6">
            <ShortsSheetHandle
              onMove={setSheetOffset}
              onClose={() => dialogRef.current?.close()}
            />
            {detail && (
              <>
                <VoteRows
                  detail={detail}
                  disabled={voting}
                  onVote={(id) => void handleVote(id)}
                />
                {detail.voted && (
                  <p className="m-0 text-[12px] text-ui-subtle">
                    응답 {detail.voteCount.toLocaleString('ko-KR')}개
                  </p>
                )}
                {voteError && (
                  <p role="status" className={STATUS_CLASS}>
                    {voteError}
                  </p>
                )}
                <Fragment key={opinionDialog.opening}>
                  {renderOpinions?.({ trialId: trial.trialId, voted: detail.voted, options }) ?? (
                    detail.voted && <p role="status" className={STATUS_CLASS}>의견 목록 연결을 준비 중이에요.</p>
                  )}
                </Fragment>
              </>
            )}
          </div>
        )}
      </dialog>
    </article>
  )
}

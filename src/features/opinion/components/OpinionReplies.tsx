import { useEffect, useId, useState } from 'react'
import { Button } from '../../../shared/components/Button'
import { RetryMessage, StatusMessage } from '../../../shared/components/StatusMessage'
import { cn } from '../../../shared/utils/cn'
import { getOpinionPage, type OpinionPageResult } from '../api/opinionApi'
import type { DeletedOpinionParent, OpinionAreaProps, OpinionListCounts } from '../types/opinion'
import { OpinionComposer } from './OpinionComposer'
import { OpinionSkeleton } from './OpinionSkeleton'
import { OpinionRow } from './OpinionRow'

const REPLY_PAGE_SIZE = 20

interface OpinionRepliesProps {
  trialId: number
  parent: { opinionId: number; authorNickname: string } | DeletedOpinionParent
  options: OpinionAreaProps['options']
  request: typeof fetch
  isComposing: boolean
  isExpanded: boolean
  onCompose: () => void
  onCancel: () => void
  onExpandedChange: (expanded: boolean) => void
  onCountsChange: (counts: OpinionListCounts) => void
  opinionRevision: number
  onOpinionChanged: () => void
  onDeleted: (parentOpinionId: number | null) => void
  deletionRevision: number
  editingId?: string
  onEdit: (rowId?: string) => void
}

export function OpinionReplies({
  trialId, parent, options, request, isComposing, isExpanded,
  onCompose, onCancel, onExpandedChange, onCountsChange, opinionRevision, onOpinionChanged, onDeleted, deletionRevision, editingId, onEdit,
}: OpinionRepliesProps) {
  const replyTo = 'authorNickname' in parent ? parent : undefined
  const id = useId()
  const [revision, setRevision] = useState(0)
  const [serverPage, setServerPage] = useState<number>()
  const [summary, setSummary] = useState<{ revision: number; result: OpinionPageResult }>()
  const summaryResult = summary?.revision === revision ? summary.result : undefined
  const total = summaryResult?.status === 'loaded' ? summaryResult.data.totalElements : 0
  const oldestServerPage = Math.max(0, Math.ceil(total / REPLY_PAGE_SIZE) - 1)
  // The API pages newest first. Start at its last page and reverse each page.
  const currentServerPage = Math.min(serverPage ?? oldestServerPage, oldestServerPage)
  const showThread = isExpanded && (total > 0 || summaryResult === undefined)

  useEffect(() => {
    const controller = new AbortController()

    async function loadCount() {
      const result = await getOpinionPage(
        trialId, 'latest', undefined, 0, controller.signal, request, parent.opinionId, 1,
      ).catch((): OpinionPageResult => ({ status: 'failed' }))
      if (controller.signal.aborted) return

      setSummary({ revision, result })
      if (revision > 0 && result.status === 'loaded') onCountsChange(result.data)
    }

    void loadCount()
    return () => controller.abort()
  }, [deletionRevision, onCountsChange, parent.opinionId, request, revision, trialId])

  function handleCreated() {
    onCancel()
    onExpandedChange(true)
    setServerPage(0)
    setRevision((current) => current + 1)
  }

  return (
    <div className="-mt-1 mb-3 grid min-w-0 gap-2">
      {replyTo && (
        <button
          type="button"
          className="w-fit cursor-pointer border-0 bg-transparent p-0 text-left inherit-font text-[12px] text-ui-subtle hover:text-ui-muted focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-expanded={isComposing}
          onClick={isComposing ? onCancel : onCompose}
        >
          답글 달기
        </button>
      )}
      {replyTo && isComposing && (
        <OpinionComposer trialId={trialId} request={request} replyTo={replyTo}
          onCancelReply={onCancel} onCreated={handleCreated} />
      )}
      {(showThread || total > 0) && (
        <div className={cn('min-w-0 px-3', showThread && 'rounded-md bg-ui-field py-2')}>
          <button
            type="button"
            className="flex w-fit cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left inherit-font text-[12px] font-bold text-ui-muted focus-visible:outline-2 focus-visible:outline-offset-2"
            aria-expanded={showThread}
            aria-controls={showThread ? id : undefined}
            onClick={() => {
              if (!showThread) setServerPage(undefined)
              onExpandedChange(!showThread)
            }}
          >
            <span className="w-4 border-t border-ui-disabled" aria-hidden="true" />
            {showThread ? '답글 숨기기' : '답글 ' + total + '개 보기'}
          </button>
          {showThread && (
            <div id={id} className="mt-1">
              {total === 0 ? (
                <OpinionSkeleton reply />
              ) : (
                <ReplyPage key={revision + ':' + currentServerPage}
                  trialId={trialId} parentOpinionId={parent.opinionId} options={options}
                  request={request} serverPage={currentServerPage}
                  opinionRevision={opinionRevision} onOpinionChanged={onOpinionChanged} onDeleted={onDeleted} editingId={editingId} onEdit={onEdit} />
              )}
              {oldestServerPage > 0 && (
                <nav aria-label="답글 페이지" className="flex justify-center gap-2">
                  <Button size="medium" variant="secondary" disabled={currentServerPage === oldestServerPage}
                    onClick={() => setServerPage(currentServerPage + 1)}>
                    이전 답글
                  </Button>
                  <Button size="medium" variant="secondary" disabled={currentServerPage === 0}
                    onClick={() => setServerPage(currentServerPage - 1)}>
                    다음 답글
                  </Button>
                </nav>
              )}
            </div>
          )}
        </div>
      )}
      {summaryResult?.status === 'failed' && (
        <RetryMessage onRetry={() => setRevision((current) => current + 1)}>
          답글 수를 불러오지 못했어요.
        </RetryMessage>
      )}
    </div>
  )
}

function ReplyPage({
  trialId, parentOpinionId, options, request, serverPage, opinionRevision, onOpinionChanged, onDeleted, editingId, onEdit,
}: Pick<OpinionRepliesProps, 'trialId' | 'options' | 'request' | 'opinionRevision' | 'onOpinionChanged' | 'onDeleted' | 'editingId' | 'onEdit'> & {
  parentOpinionId: number
  serverPage: number
}) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<OpinionPageResult>()

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      const value = await getOpinionPage(
        trialId, 'latest', undefined, serverPage, controller.signal, request, parentOpinionId, REPLY_PAGE_SIZE,
      ).catch((): OpinionPageResult => ({ status: 'failed' }))
      if (!controller.signal.aborted) setResult(value)
    }

    void load()
    return () => controller.abort()
  }, [attempt, opinionRevision, parentOpinionId, request, serverPage, trialId])

  if (!result) return <OpinionSkeleton reply />
  if (result.status === 'unauthorized') return <StatusMessage>로그인한 뒤 답글을 볼 수 있어요.</StatusMessage>
  if (result.status === 'locked') return <StatusMessage>투표한 뒤 답글을 볼 수 있어요.</StatusMessage>
  if (result.status === 'notFound') return <StatusMessage>답글을 볼 수 없어요.</StatusMessage>
  if (result.status !== 'loaded') {
    return (
      <RetryMessage onRetry={() => {
        setResult(undefined)
        setAttempt((current) => current + 1)
      }}>
        답글을 불러오지 못했어요.
      </RetryMessage>
    )
  }

  if (result.data.content.length === 0) return <StatusMessage>아직 답글이 없어요.</StatusMessage>

  return (
    <div className="divide-y divide-ui-border">
      {result.data.content.toReversed().map((reply) => (
        <OpinionRow key={reply.opinionId} opinion={reply} request={request} onOpinionChanged={onOpinionChanged} onDeleted={onDeleted}
          editingId={editingId} onEdit={onEdit}
          optionIndex={options.findIndex((option) => option.optionId === reply.optionId)} />
      ))}
    </div>
  )
}

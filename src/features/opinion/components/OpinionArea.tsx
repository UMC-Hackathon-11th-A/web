import { useCallback, useEffect, useState } from 'react'
import { Button } from '../../../shared/components/Button'
import { Chip } from '../../../shared/components/Chip'
import { RetryMessage, StatusMessage } from '../../../shared/components/StatusMessage'
import { getOpinionPage, type OpinionPageResult } from '../api/opinionApi'
import type { DeletedOpinionParent, OpinionAreaProps, OpinionItem, OpinionListCounts, OpinionSort } from '../types/opinion'
import { LockedOpinionPreview } from './LockedOpinionPreview'
import { OpinionComposer } from './OpinionComposer'
import { OpinionSkeleton } from './OpinionSkeleton'
import { OpinionFilterRail } from './OpinionFilterRail'
import { OpinionReplies } from './OpinionReplies'
import { OpinionRow } from './OpinionRow'

const SORTS = {
  recommended: '추천순',
  latest: '최신순',
}

export function OpinionArea({ voted, ...props }: OpinionAreaProps) {
  if (!voted) return <LockedOpinionPreview options={props.options} />

  return <OpinionList key={props.trialId} {...props} />
}

function OpinionList({
  trialId,
  options,
  request = fetch,
  onOpinionCountChange,
}: Omit<OpinionAreaProps, 'voted'>) {
  const [sort, setSort] = useState<OpinionSort>('recommended')
  const [optionId, setOptionId] = useState<number>()
  const [page, setPage] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [replyDeletions, setReplyDeletions] = useState<Record<number, number>>({})
  const [opinionRevision, setOpinionRevision] = useState(0)
  const [editingId, setEditingId] = useState<string>()
  const [activeReplyId, setActiveReplyId] = useState<number>()
  const [expandedThreads, setExpandedThreads] = useState<Record<number, boolean>>({})
  const [response, setResponse] = useState<{
    key: string
    result: OpinionPageResult
    counts?: OpinionListCounts
  }>()
  const key = JSON.stringify([sort, optionId, page])
  const result = response?.key === key ? response.result : undefined

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      const value = await getOpinionPage(
        trialId, sort, optionId, page, controller.signal, request,
      ).catch((): OpinionPageResult => ({ status: 'failed' }))
      if (controller.signal.aborted) return
      if (page > 0 && value.status === 'loaded' && value.data.content.length === 0) {
        setPage((current) => Math.max(0, current - 1))
      }
      if (value.status === 'loaded') onOpinionCountChange?.(value.data.totalOpinionCount)

      setResponse((previous) => ({
        key,
        result: value,
        counts: value.status === 'loaded' ? value.data : previous?.counts,
      }))
    }

    void load()
    return () => controller.abort()
  }, [attempt, key, onOpinionCountChange, opinionRevision, optionId, page, request, sort, trialId])

  const updateCounts = useCallback((counts: OpinionListCounts) => {
    setResponse((current) => current && { ...current, counts })
    onOpinionCountChange?.(counts.totalOpinionCount)
  }, [onOpinionCountChange])

  if (result?.status === 'locked') return <LockedOpinionPreview options={options} />
  if (result?.status === 'unauthorized') return <StatusMessage>로그인한 뒤 의견을 볼 수 있어요.</StatusMessage>
  if (result?.status === 'notFound') return <StatusMessage>재판을 찾을 수 없어요.</StatusMessage>

  const content = result?.status === 'loaded' ? result.data.content : []
  const deletedParents = new Map((result?.status === 'loaded' ? result.data.deletedParents ?? [] : [])
    .map((parent) => [parent.opinionId, parent]))
  const shownDeletedParents = new Set<number>()
  const visibleRoots = new Set(content.filter((opinion) => opinion.parentOpinionId == null)
    .map((opinion) => opinion.opinionId))
  // A deleted parent has no active list row. Anchor it at its first reply on this page.
  const visibleOpinions = content.flatMap<OpinionItem | DeletedOpinionParent>((opinion) => {
    const parentId = opinion.parentOpinionId
    if (parentId == null) return [opinion]

    const deletedParent = deletedParents.get(parentId)
    if (deletedParent) {
      if (shownDeletedParents.has(parentId)) return []
      shownDeletedParents.add(parentId)
      return [deletedParent]
    }

    return !visibleRoots.has(parentId) || (sort === 'recommended' && opinion.isBest) ? [opinion] : []
  })

  function changePage(next: number) {
    setActiveReplyId(undefined)
    setEditingId(undefined)
    setPage(next)
  }

  function selectOption(value?: number) {
    setOptionId(value)
    changePage(0)
  }

  function handleOpinionChanged() {
    setOpinionRevision((current) => current + 1)
  }

  function handleDeleted(parentOpinionId: number | null) {
    if (parentOpinionId != null) {
      setReplyDeletions((current) => ({
        ...current,
        [parentOpinionId]: (current[parentOpinionId] ?? 0) + 1,
      }))
    }
    handleOpinionChanged()
  }

  function refreshOpinions() {
    setPage(0)
    setAttempt((value) => value + 1)
  }

  return (
    <section className="grid min-w-0 grid-cols-1 gap-2" aria-label="의견 목록">
      <OpinionComposer trialId={trialId} request={request} onCreated={refreshOpinions} />
      <div className="flex min-w-0 items-center gap-2">
        <OpinionFilterRail label="선택지 필터">
          <Chip className="shrink-0" selected={optionId === undefined}
            count={response?.counts?.totalOpinionCount} onClick={() => selectOption()}>
            전체
          </Chip>
          {options.map((option, index) => (
            <Chip key={option.optionId} className="max-w-56 shrink-0 text-left font-normal aria-pressed:font-bold [&>span:first-child]:min-w-0 [&>span:first-child]:truncate"
              title={option.label} selected={optionId === option.optionId}
              count={response?.counts?.optionOpinionCounts.find(
                (count) => count.optionId === option.optionId,
              )?.opinionCount}
              onClick={() => selectOption(option.optionId)}>
              {String.fromCharCode(65 + index)} {option.label}
            </Chip>
          ))}
        </OpinionFilterRail>
        <button
          type="button"
          aria-label={'의견 정렬 ' + SORTS[sort] + ', 누르면 ' + SORTS[sort === 'latest' ? 'recommended' : 'latest'] + '으로 전환'}
          className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[12px] font-bold text-ui-primary-dark inherit-font focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={() => {
            setSort((current) => current === 'latest' ? 'recommended' : 'latest')
            changePage(0)
          }}
        >
          <span aria-hidden="true" className="grid text-start text-[11px] leading-tight">
            <span className={sort === 'latest' ? 'text-ui-primary-dark' : 'font-normal text-ui-subtle'}>최신순</span>
            <span className={sort === 'recommended' ? 'text-ui-primary-dark' : 'font-normal text-ui-subtle'}>추천순</span>
          </span>
        </button>
      </div>
      {!result && <OpinionSkeleton />}
      {result?.status === 'failed' && (
        <RetryMessage onRetry={() => {
          setResponse(undefined)
          setAttempt((value) => value + 1)
        }}>
          의견을 불러오지 못했어요.
        </RetryMessage>
      )}
      {result?.status === 'loaded' && (
        <>
          {visibleOpinions.length === 0 ? (
            <StatusMessage>아직 의견이 없어요.</StatusMessage>
          ) : (
            <div className="divide-y divide-ui-border border-b border-ui-border">
              {visibleOpinions.map((opinion) => {
                const isDeleted = 'message' in opinion

                return (
                  <div key={opinion.opinionId} className="flow-root">
                    {isDeleted ? (
                      <p className="m-0 py-3 text-[13px] text-ui-muted">{opinion.message}</p>
                    ) : (
                      <OpinionRow opinion={opinion} request={request} onOpinionChanged={handleOpinionChanged} onDeleted={handleDeleted} showReplyLabel={opinion.parentOpinionId != null}
                        editingId={editingId} onEdit={setEditingId}
                        optionIndex={options.findIndex((option) => option.optionId === opinion.optionId)} />
                    )}
                    {(isDeleted || opinion.parentOpinionId == null) && (
                      <OpinionReplies
                        trialId={trialId}
                        parent={opinion}
                        options={options}
                        request={request}
                        isComposing={activeReplyId === opinion.opinionId}
                        isExpanded={expandedThreads[opinion.opinionId] ?? isDeleted}
                        onCompose={() => setActiveReplyId(opinion.opinionId)}
                        onCancel={() => setActiveReplyId(undefined)}
                        onExpandedChange={(expanded) => setExpandedThreads((current) => ({
                          ...current,
                          [opinion.opinionId]: expanded,
                        }))}
                        onCountsChange={updateCounts}
                        opinionRevision={opinionRevision}
                        onOpinionChanged={handleOpinionChanged}
                        onDeleted={handleDeleted}
                        deletionRevision={replyDeletions[opinion.opinionId] ?? 0}
                        editingId={editingId}
                        onEdit={setEditingId}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          )}
          {(page > 0 || result.data.hasNext) && (
            <nav aria-label="의견 페이지" className="flex justify-center gap-2">
              <Button size="medium" variant="secondary" disabled={page === 0}
                onClick={() => changePage(page - 1)}>
                이전
              </Button>
              <Button size="medium" variant="secondary" disabled={!result.data.hasNext}
                onClick={() => changePage(page + 1)}>
                다음
              </Button>
            </nav>
          )}
        </>
      )}
    </section>
  )
}

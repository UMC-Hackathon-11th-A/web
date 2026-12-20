import type { OpinionSort } from '../types/opinion'

const SORT_LABELS = {
  recommended: '추천순',
  latest: '최신순',
}

interface OpinionSortToggleProps {
  sort: OpinionSort
  onChange?: (sort: OpinionSort) => void
}

export function OpinionSortToggle({ sort, onChange }: OpinionSortToggleProps) {
  const nextSort = sort === 'recommended' ? 'latest' : 'recommended'

  return (
    <button
      type="button"
      aria-label={`${SORT_LABELS[sort]} · 의견 정렬${onChange ? `, ${SORT_LABELS[nextSort]}으로 전환` : ''}`}
      disabled={!onChange}
      className="inline-flex h-[34px] w-[52px] shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap border-0 bg-transparent p-0 text-[12px]/[18px] font-bold text-ui-primary-dark inherit-font focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:text-ui-subtle"
      onClick={() => onChange?.(nextSort)}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"
        strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M1 4.5 3.5 2 6 4.5M3.5 2v8M6 7.5 8.5 10 11 7.5M8.5 10V2" />
      </svg>
      {SORT_LABELS[sort]}
    </button>
  )
}

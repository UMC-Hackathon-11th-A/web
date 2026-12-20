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
      className="inline-flex h-[34px] w-[52px] shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap border-0 bg-transparent p-0 text-[12px]/[18px] font-bold tracking-normal text-ui-primary-dark inherit-font focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:text-ui-subtle"
      onClick={() => onChange?.(nextSort)}
    >
      <svg className="shrink-0" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
        strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m2 5.33 2.67-2.66 2.66 2.66M4.67 2.67v10.66m4-2.66 2.66 2.66L14 10.67m-2.67 2.66V2.67" />
      </svg>
      {SORT_LABELS[sort]}
    </button>
  )
}

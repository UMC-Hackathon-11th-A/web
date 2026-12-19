import { Sort } from '../../../shared/components/Sort'
import { Skeleton } from '../../../shared/components/Skeleton'
import { TRIAL_SORT_OPTIONS, type TrialSort } from '../types/trial'

interface TrialListHeaderProps {
  title: string
  titleLoading?: boolean
  sort: TrialSort
  onSortChange: (sort: TrialSort) => void
}

/** 목록 위 제목과 정렬 (Figma List header) */
export function TrialListHeader({
  title,
  titleLoading = false,
  sort,
  onSortChange,
}: TrialListHeaderProps) {
  return (
    <div className="flex items-center justify-between pt-2">
      {titleLoading ? (
        <div role="status" aria-label="게시판 제목 불러오는 중" className="flex h-6 items-center">
          <Skeleton className="h-4 w-16" />
        </div>
      ) : (
        <h2 className="m-0 text-[16px] leading-[24px] font-bold text-ui-strong">
          {title}
        </h2>
      )}
      <Sort
        options={TRIAL_SORT_OPTIONS}
        value={sort}
        onChange={onSortChange}
        size="small"
      />
    </div>
  )
}

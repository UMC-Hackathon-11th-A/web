import { Skeleton } from '../../../shared/components/Skeleton'

export function TrialDetailSkeleton() {
  return (
    <div role="status" aria-label="재판 불러오는 중" className="pb-8">
      <div className="border-b border-ui-soft py-4">
        <div className="flex h-[30px] items-center">
          <Skeleton className="h-5 w-2/3" />
        </div>
        <div className="mt-2 flex h-[18px] items-center gap-2">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-3 w-14" />
        </div>
      </div>
      <div className="grid gap-2 py-6">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-3/5" />
      </div>
      <div className="grid gap-2 pb-5">
        <Skeleton className="h-10 rounded-[8px]" />
        <Skeleton className="h-10 rounded-[8px]" />
      </div>
      <div className="border-t border-ui-soft pt-4">
        <Skeleton className="h-12 rounded-[12px]" />
      </div>
    </div>
  )
}

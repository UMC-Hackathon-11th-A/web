import { Skeleton } from '../../../shared/components/Skeleton'

export function HomeFeedSkeleton() {
  return (
    <div role="status" aria-label="재판 목록 불러오는 중" className="mt-4 grid gap-2 min-[1024px]:gap-0">
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="grid gap-2 border-b border-ui-soft py-3" aria-hidden="true">
          <div className="grid gap-1">
            <div className="flex h-6 items-center"><Skeleton className="h-5 w-2/5" /></div>
            <div className="flex h-[22px] items-center"><Skeleton className="h-3 w-3/5" /></div>
          </div>
          <div className="flex h-[18px] items-center gap-3">
            <Skeleton className="h-3 w-14" />
            <Skeleton className="h-3 w-7" />
            <Skeleton className="h-3 w-7" />
            <Skeleton className="ms-auto h-3 w-8" />
          </div>
        </div>
      ))}
    </div>
  )
}

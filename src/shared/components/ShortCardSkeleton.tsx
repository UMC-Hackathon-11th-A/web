import { Skeleton } from './Skeleton'
import { cn } from '../utils/cn'

export function ShortCardSkeleton({ className, showAction = true }: { className?: string; showAction?: boolean }) {
  return (
    <article role="status" aria-label="숏폼 카드 불러오는 중" className={cn(
      'relative box-border grid w-full min-w-0 grid-rows-[auto_minmax(0,1fr)_auto] rounded-[20px] bg-white p-5',
      className,
    )}>
      <div className="border-b border-ui-soft pb-4">
        <div className="mb-2 flex h-[30px] items-center"><Skeleton className="h-6 w-2/3" /></div>
        <div className="flex h-[18px] items-center gap-1.5">
          <Skeleton className="h-3 w-9" />
          <Skeleton className="h-3 w-10" />
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
      <div className="min-h-0 pt-4">
        <div className="flex h-[22px] items-center"><Skeleton className="h-3 w-4/5" /></div>
        <div className="flex h-[22px] items-center"><Skeleton className="h-3 w-3/5" /></div>
      </div>
      <div className="pt-1"><Skeleton className="h-28 rounded-[12px]" /></div>
      {showAction && <Skeleton className="absolute -right-1 -bottom-1 size-12 rounded-full bg-ui-primary-pale" />}
    </article>
  )
}

import { Skeleton } from '../../../shared/components/Skeleton'

export function OpinionSkeleton({ reply = false }: { reply?: boolean }) {
  return (
    <div
      role="status"
      aria-label={reply ? '답글 불러오는 중' : '의견 불러오는 중'}
      className={reply ? '[--ui-soft:var(--ui-border)]' : 'divide-y divide-ui-soft'}
    >
      {Array.from({ length: reply ? 1 : 2 }, (_, index) => (
        <div key={index} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 py-3">
          <div className="grid gap-2">
            <div className="flex h-[22px] items-center gap-1.5">
              <Skeleton className="h-full w-8 rounded-[4px]" />
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-3 w-8" />
            </div>
            <div className="flex h-[21px] items-center">
              <Skeleton className={index === 0 ? 'h-3.5 w-4/5' : 'h-3.5 w-3/5'} />
            </div>
            {!reply && <Skeleton className="my-0.5 h-3 w-12" />}
          </div>
          <Skeleton className="size-6 rounded-full" />
        </div>
      ))}
    </div>
  )
}

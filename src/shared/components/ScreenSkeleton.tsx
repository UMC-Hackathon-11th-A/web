import { Skeleton } from './Skeleton'
import { ShortCardSkeleton } from './ShortCardSkeleton'

type Screen = 'feed' | 'categories' | 'shorts' | 'my'

export function ScreenSkeleton({ screen, label }: { screen: Screen; label?: string }) {
  if (screen === 'shorts') {
    return (
      <div className="mx-auto box-border flex min-h-[410px] w-full max-w-[600px] min-w-0 flex-1 bg-ui-border px-6 pt-4 pb-[22px]">
        <ShortCardSkeleton />
      </div>
    )
  }

  if (screen === 'my') {
    return (
      <div role="status" aria-label="내 정보 불러오는 중" className="grid gap-4">
        <div className="grid gap-3 rounded-[16px] bg-ui-primary-pale p-4">
          <Skeleton className="h-6 w-2/5 bg-ui-primary-tint" />
          <Skeleton className="h-4 w-1/3 bg-ui-primary-tint" />
          <Skeleton className="h-2 w-full bg-white" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Skeleton className="h-9" />
          <Skeleton className="h-9" />
          <Skeleton className="h-9" />
        </div>
      </div>
    )
  }

  return (
    <div role="status" aria-label={label ?? (screen === 'categories' ? '카테고리 불러오는 중' : '재판 목록 불러오는 중')} className="w-full">
      {Array.from({ length: screen === 'categories' ? 5 : 4 }, (_, index) => (
        <div key={index} className={screen === 'categories'
          ? 'flex items-center gap-3 border-b border-ui-soft py-3 min-[1024px]:py-[30px]'
          : 'grid gap-2 border-b border-ui-soft py-3'}>
          {screen === 'categories' && <Skeleton className="size-11 shrink-0 rounded-[12px]" />}
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-5 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          {screen === 'feed' && <Skeleton className="h-3 w-1/4" />}
        </div>
      ))}
    </div>
  )
}

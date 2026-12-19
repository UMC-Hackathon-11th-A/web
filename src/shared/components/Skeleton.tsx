import { cn } from '../utils/cn'

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('rounded-[6px] bg-ui-soft motion-safe:animate-pulse', className)} />
}

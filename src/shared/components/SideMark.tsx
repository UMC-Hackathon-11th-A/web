import { cn } from '../utils/cn'

export function SideMark({
  letter,
  mine = false,
}: {
  letter: string
  mine?: boolean
}) {
  return (
    <span
      className={cn(
        'inline-grid h-6 w-6 flex-none place-items-center rounded-[6px] bg-ui-soft text-[13px] font-bold text-ui-subtle',
        mine && 'bg-ui-primary-tint text-ui-strong',
      )}
    >
      {letter}
    </span>
  )
}

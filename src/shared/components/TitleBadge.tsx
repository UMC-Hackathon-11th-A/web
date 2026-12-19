import trophy from '../../assets/ui/75370c975e3efbf1.svg'
import { cn } from '../utils/cn'

export function TitleBadge({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1 rounded-[4px] bg-ui-primary-pale px-1.5 py-0.5 text-[11px] leading-[1.3] font-bold text-ui-primary-dark',
      className,
    )}>
      <img className="block h-auto w-3 flex-none" src={trophy} alt="" />
      {children}
    </span>
  )
}

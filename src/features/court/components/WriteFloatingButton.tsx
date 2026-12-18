import { AppLink } from '../../../shared/components/AppLink'
import { cn } from '../../../shared/utils/cn'

interface WriteFloatingButtonProps {
  href: string
  className?: string
}

export function WriteFloatingButton({ href, className }: WriteFloatingButtonProps) {
  return (
    <AppLink
      href={href}
      aria-label="글쓰기"
      className={cn(
        'pointer-events-auto grid size-14 shrink-0 place-items-center rounded-full bg-ui-primary-dark text-white shadow-lg outline-offset-4 hover:bg-ui-primary focus-visible:outline-2 focus-visible:outline-ui-primary',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="relative block size-6 before:absolute before:inset-x-1 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:rounded-full before:bg-current after:absolute after:inset-y-1 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:rounded-full after:bg-current"
      />
    </AppLink>
  )
}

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
      aria-label="게시글 작성"
      className={cn(
        'group pointer-events-auto box-border inline-flex h-14 min-w-14 shrink-0 items-center rounded-full bg-ui-primary-dark px-4 text-white shadow-lg outline-offset-4 hover:bg-ui-primary focus-visible:outline-2 focus-visible:outline-ui-primary',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="relative block size-6 shrink-0 before:absolute before:inset-x-1 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:rounded-full before:bg-current after:absolute after:inset-y-1 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:rounded-full after:bg-current"
      />
      <span
        aria-hidden="true"
        className="max-w-0 overflow-hidden text-[14px] font-semibold whitespace-nowrap opacity-0 transition-[max-width,margin,opacity] duration-200 group-hover:ms-2 group-hover:max-w-32 group-hover:opacity-100 group-focus-visible:ms-2 group-focus-visible:max-w-32 group-focus-visible:opacity-100 motion-reduce:transition-none"
      >
        게시글 작성
      </span>
    </AppLink>
  )
}

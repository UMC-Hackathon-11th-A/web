import { type ReactNode } from 'react'
import logo from '../../assets/ui/860c203f2dea6d35.svg'
import search from '../../assets/ui/c668bc1fd139a67a.svg'
import back from '../../assets/ui/119440c878bb7b92.svg'
import close from '../../assets/ui/17fa0809329afe9f.svg'
import write from '../../assets/ui/b2d77fb4c619e3b7.svg'
import { cn } from '../utils/cn'

interface TopBarProps {
  variant?: 'brand' | 'back' | 'close'
  title?: string
  onBack?: () => void
  onClose?: () => void
  onSearch?: () => void
  onWrite?: () => void
  children?: ReactNode
  action?: ReactNode
  className?: string
  titleClassName?: string
  dismissClassName?: string
}

const ICON_BUTTON_CLASS =
  'grid h-10 w-8 cursor-pointer place-items-center border-0 bg-transparent p-0'

export function TopBar({
  variant = 'brand',
  title,
  onBack,
  onClose,
  onSearch,
  onWrite,
  children,
  action,
  className,
  titleClassName,
  dismissClassName,
}: TopBarProps) {
  const hasBack = variant === 'back' && onBack
  const hasClose = variant === 'close' && onClose

  return (
    <header
      className={cn(
        'box-border flex min-h-14 items-center gap-3 border-b border-ui-border bg-white px-4 py-0 text-ui-strong',
        className,
      )}
    >
      {variant === 'brand' && (
        <img className="block flex-none" src={logo} alt="버드나무" />
      )}
      {(hasBack || hasClose) && (
        <button
          className={cn(ICON_BUTTON_CLASS, dismissClassName)}
          type="button"
          aria-label={hasBack ? '뒤로 가기' : '닫기'}
          onClick={hasBack || hasClose || undefined}
        >
          <img
            className="block flex-none"
            src={hasBack ? back : close}
            alt=""
          />
        </button>
      )}
      <div className={cn('min-w-0 flex-1 text-left text-[18px] leading-[1.3] font-bold', titleClassName)}>
        {children ?? title}
      </div>
      {action}
      {onSearch && (
        <button
          className={ICON_BUTTON_CLASS}
          type="button"
          aria-label="검색"
          onClick={onSearch}
        >
          <img className="block flex-none" src={search} alt="" />
        </button>
      )}
      {onWrite && (
        <button
          className={cn(ICON_BUTTON_CLASS, 'size-11')}
          type="button"
          aria-label="글쓰기"
          onClick={onWrite}
        >
          <img className="block flex-none" src={write} alt="" />
        </button>
      )}
    </header>
  )
}

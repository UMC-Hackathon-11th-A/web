import './TopBar.css'

import { type ReactNode } from 'react'
import logo from '../../assets/ui/860c203f2dea6d35.svg'
import search from '../../assets/ui/c668bc1fd139a67a.svg'
import back from '../../assets/ui/119440c878bb7b92.svg'
import close from '../../assets/ui/17fa0809329afe9f.svg'
import write from '../../assets/ui/b2d77fb4c619e3b7.svg'

interface TopBarProps {
  variant?: 'brand' | 'back' | 'close'
  title?: string
  onBack?: () => void
  onClose?: () => void
  onSearch?: () => void
  onWrite?: () => void
  children?: ReactNode
  action?: ReactNode
}

export function TopBar({
  variant = 'brand',
  title,
  onBack,
  onClose,
  onSearch,
  onWrite,
  children,
  action,
}: TopBarProps) {
  const hasBack = variant === 'back' && onBack
  const hasClose = variant === 'close' && onClose

  return (
    <header className="ui-top-bar" data-variant={variant}>
      {variant === 'brand' && (
        <img
          className="ui-icon ui-top-bar-logo"
          src={logo}
          alt="도파민 재판소"
        />
      )}
      {(hasBack || hasClose) && (
        <button
          type="button"
          aria-label={hasBack ? '뒤로 가기' : '닫기'}
          onClick={hasBack || hasClose || undefined}
        >
          <img className="ui-icon" src={hasBack ? back : close} alt="" />
        </button>
      )}
      <div className="ui-top-bar-content">{children ?? title}</div>
      {action}
      {onSearch && (
        <button type="button" aria-label="검색" onClick={onSearch}>
          <img className="ui-icon" src={search} alt="" />
        </button>
      )}
      {onWrite && (
        <button type="button" aria-label="글쓰기" onClick={onWrite}>
          <img className="ui-icon" src={write} alt="" />
        </button>
      )}
    </header>
  )
}

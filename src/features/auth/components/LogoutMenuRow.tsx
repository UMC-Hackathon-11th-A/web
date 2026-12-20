import { useState } from 'react'
import { BottomSheet } from '../../../shared/components/BottomSheet'
import { Button } from '../../../shared/components/Button'
import { Spinner } from '../../../shared/components/Spinner'
import { MenuRow } from '../../../shared/components/MenuRow'
import { cn } from '../../../shared/utils/cn'
import { useLogout } from '../hooks/useLogout'

interface LogoutMenuRowProps {
  request?: typeof fetch
  showChevron?: boolean
  tone?: 'default' | 'danger'
  className?: string
}

export function LogoutMenuRow({ request, showChevron, tone, className }: LogoutMenuRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { isLoggingOut, handleLogout } = useLogout(request)

  function handleClose() {
    if (!isLoggingOut) setIsOpen(false)
  }

  return (
    <>
      <MenuRow
        className={cn('min-h-13 cursor-pointer', className)}
        showChevron={showChevron}
        tone={tone}
        disabled={isLoggingOut}
        onClick={() => setIsOpen(true)}
      >
        로그아웃
      </MenuRow>
      <BottomSheet open={isOpen} title="로그아웃할까요?" onClose={handleClose} desktopBackdrop="page" desktopViewportCentered>
        <div className="flex gap-2 pt-2">
          <Button
            variant="ghost"
            className="flex-1 border-ui-disabled bg-white"
            autoFocus
            disabled={isLoggingOut}
            onClick={handleClose}
          >
            취소
          </Button>
          <Button
            className="flex-1"
            disabled={isLoggingOut}
            onClick={handleLogout}
          >
            {isLoggingOut ? <Spinner label="로그아웃 중">로그아웃</Spinner> : '로그아웃'}
          </Button>
        </div>
      </BottomSheet>
    </>
  )
}

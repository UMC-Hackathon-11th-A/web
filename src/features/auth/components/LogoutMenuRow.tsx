import { useState } from 'react'
import { BottomSheet } from '../../../shared/components/BottomSheet'
import { Button } from '../../../shared/components/Button'
import { MenuRow } from '../../../shared/components/MenuRow'
import { useLogout } from '../hooks/useLogout'

interface LogoutMenuRowProps {
  request?: typeof fetch
  showChevron?: boolean
  tone?: 'default' | 'danger'
}

export function LogoutMenuRow({ request, showChevron, tone }: LogoutMenuRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { isLoggingOut, handleLogout } = useLogout(request)

  function handleClose() {
    if (!isLoggingOut) setIsOpen(false)
  }

  return (
    <>
      <MenuRow
        className="min-h-13 cursor-pointer"
        showChevron={showChevron}
        tone={tone}
        disabled={isLoggingOut}
        onClick={() => setIsOpen(true)}
      >
        로그아웃
      </MenuRow>
      <BottomSheet open={isOpen} title="로그아웃할까요?" onClose={handleClose}>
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
            {isLoggingOut ? '로그아웃하는 중' : '로그아웃'}
          </Button>
        </div>
      </BottomSheet>
    </>
  )
}

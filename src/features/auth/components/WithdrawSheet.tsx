import { useState } from 'react'
import { BottomSheet } from '../../../shared/components/BottomSheet'
import { Button } from '../../../shared/components/Button'
import { Spinner } from '../../../shared/components/Spinner'
import { Checkbox } from '../../../shared/components/Checkbox'
import { useWithdraw } from '../hooks/useWithdraw'

interface WithdrawSheetProps {
  open: boolean
  onClose: () => void
  request?: typeof fetch
}

/**
 * P-135 회원 탈퇴 확인 시트. 계정 화면(P-134)의 "회원탈퇴"에서 연다.
 * 안내를 확인했다고 체크해야 탈퇴할 수 있다.
 */
export function WithdrawSheet({ open, onClose, request }: WithdrawSheetProps) {
  const [isConfirmed, setIsConfirmed] = useState(false)
  const { isSubmitting, errorMessage, handleWithdraw } = useWithdraw(request)

  function handleClose() {
    // 탈퇴 요청 중에는 닫지 않는다.
    if (isSubmitting) return
    setIsConfirmed(false)
    onClose()
  }

  return (
    <BottomSheet open={open} title="정말 탈퇴할까요?" onClose={handleClose} desktopBackdrop="none" desktopViewportCentered>
      <div className="grid gap-4">
        <p className="m-0 text-[14px]/[22px] text-ui-muted">
          탈퇴하면 계정은 되돌릴 수 없어요. 작성한 재판, 투표, 의견, 좋아요는 삭제되지 않고 그대로 남아요.
        </p>
        <Checkbox
          className="py-1.5 text-[14px]/[22px] text-ui-text"
          checked={isConfirmed}
          disabled={isSubmitting}
          onChange={(event) => setIsConfirmed(event.currentTarget.checked)}
        >
          안내 내용을 확인했어요
        </Checkbox>
        {errorMessage && (
          <p role="alert" className="m-0 text-[12px] text-ui-danger">
            {errorMessage}
          </p>
        )}
        <div className="flex gap-2 pt-2">
          <Button
            variant="ghost"
            className="flex-1 border-ui-disabled bg-white"
            disabled={isSubmitting}
            onClick={handleClose}
          >
            취소
          </Button>
          <Button
            className="flex-1"
            disabled={!isConfirmed || isSubmitting}
            onClick={handleWithdraw}
          >
            {isSubmitting ? <Spinner label="탈퇴 중">탈퇴하기</Spinner> : '탈퇴하기'}
          </Button>
        </div>
      </div>
    </BottomSheet>
  )
}

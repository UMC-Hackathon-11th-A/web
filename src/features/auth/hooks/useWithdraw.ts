import { useState } from 'react'
import { LOGIN_PATH } from '../../../shared/utils/loginRedirect'
import { withdraw } from '../api/authApi'

/** P-135 회원 탈퇴 요청 상태 */
export function useWithdraw(request?: typeof fetch) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleWithdraw() {
    // 요청 중 연타로 탈퇴 요청을 여러 번 보내지 않는다.
    if (isSubmitting) return
    setIsSubmitting(true)
    setErrorMessage(null)

    const result = await withdraw(request)
    // 성공과 401(세션 없음·이미 탈퇴) 모두 로그인 상태를 비웠으므로 로그인 화면으로 보낸다.
    if (
      result.status === 'ok' ||
      (result.status === 'error' && result.httpStatus === 401)
    ) {
      window.location.assign(LOGIN_PATH)
      return
    }

    setIsSubmitting(false)
    setErrorMessage('탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요')
  }

  return { isSubmitting, errorMessage, handleWithdraw }
}

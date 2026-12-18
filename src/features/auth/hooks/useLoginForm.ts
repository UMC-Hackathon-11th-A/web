import { useState, type FormEvent } from 'react'
import { setAccessToken } from '../../../shared/api/authSession'
import { readRedirectPath } from '../../../shared/utils/loginRedirect'
import { login } from '../api/authApi'

// 서버 오류 코드별 안내 문구. 어느 칸이 틀렸는지는 알려 주지 않는다(명세).
const LOGIN_ERROR_MESSAGE: Record<string, string> = {
  LOGIN_FAILED: '아이디 또는 비밀번호가 맞지 않아요',
  LOGIN_LOCKED: '로그인 시도가 많아요. 1분 후 다시 시도해 주세요',
  INVALID_INPUT: '아이디와 비밀번호를 입력해 주세요',
}
const NETWORK_ERROR_MESSAGE =
  '연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요'

/** E-001 로그인 입력·제출 상태 */
export function useLoginForm(request: typeof fetch = fetch) {
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const canSubmit = loginId.trim() !== '' && password !== '' && !isSubmitting

  function handleLoginIdChange(value: string) {
    setLoginId(value)
    setErrorMessage(null)
  }

  function handlePasswordChange(value: string) {
    setPassword(value)
    setErrorMessage(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // 요청 중 연타로 같은 로그인을 여러 번 보내지 않는다.
    if (!canSubmit) return

    setIsSubmitting(true)
    const result = await login({ loginId: loginId.trim(), password }, request)

    if (result.status === 'ok' && result.data?.accessToken) {
      setAccessToken(result.data.accessToken)
      // 로그인 전에 보던 화면으로 돌아간다. 없으면 홈.
      window.location.assign(readRedirectPath(window.location.search))
      return
    }

    setIsSubmitting(false)
    setErrorMessage(
      result.status === 'error'
        ? (LOGIN_ERROR_MESSAGE[result.code] ?? NETWORK_ERROR_MESSAGE)
        : NETWORK_ERROR_MESSAGE,
    )
  }

  return {
    loginId,
    password,
    errorMessage,
    isSubmitting,
    canSubmit,
    handleLoginIdChange,
    handlePasswordChange,
    handleSubmit,
  }
}

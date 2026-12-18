import { useState } from 'react'
import { LOGIN_PATH } from '../../../shared/utils/loginRedirect'
import { logout } from '../api/authApi'

/** 앱 설정의 로그아웃. 서버 응답과 상관없이 로그인 상태를 비우고 로그인 화면으로 보낸다. */
export function useLogout(request: typeof fetch = fetch) {
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    if (isLoggingOut) return
    setIsLoggingOut(true)
    try {
      await logout(request)
    } finally {
      window.location.assign(LOGIN_PATH)
    }
  }

  return { isLoggingOut, handleLogout }
}

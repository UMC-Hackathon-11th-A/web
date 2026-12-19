import { useEffect, type ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'
import { redirectToLogin } from '../utils/loginRedirect'
import { StatusMessage } from './StatusMessage'

/**
 * 로그인해야 볼 수 있는 화면을 감싼다.
 * 세션 확인 중이면 안내 문구를, 비로그인이면 로그인 화면으로 보낸다(돌아올 주소 포함).
 */
export function RequireAuth({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const { status } = useAuth()

  useEffect(() => {
    if (status === 'guest') redirectToLogin()
  }, [status])

  if (status === 'checking') {
    return fallback ?? <StatusMessage>로그인 상태를 확인하고 있어요</StatusMessage>
  }
  if (status === 'guest') {
    return <StatusMessage>로그인 화면으로 이동하고 있어요</StatusMessage>
  }
  return children
}

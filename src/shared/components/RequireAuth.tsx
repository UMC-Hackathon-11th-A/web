import { useEffect, type ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'
import { redirectToLogin } from '../utils/loginRedirect'
import { Spinner } from './Spinner'

/**
 * 로그인해야 볼 수 있는 화면을 감싼다.
 * 세션 확인 중에는 화면별 대기 UI를 보여 주고, 비로그인이면 로그인 화면으로 보낸다.
 */
export function RequireAuth({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const { status } = useAuth()

  useEffect(() => {
    if (status === 'guest') redirectToLogin()
  }, [status])

  if (status === 'checking' && fallback != null) return fallback
  if (status !== 'authenticated') {
    return (
      <div className="grid min-h-[40svh] place-items-center">
        <Spinner label={status === 'guest' ? '로그인 화면으로 이동 중' : '로그인 상태 확인 중'} className="size-7" />
      </div>
    )
  }
  return children
}

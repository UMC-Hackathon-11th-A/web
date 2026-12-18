import { useEffect, useSyncExternalStore } from 'react'
import {
  getAuthStatus,
  restoreSession,
  subscribeAuth,
} from '../api/authSession'

/**
 * 현재 로그인 상태를 읽는다. 상태가 바뀌면(로그인·로그아웃·세션 만료) 다시 그린다.
 * 처음 쓰일 때 새로고침 직후의 세션 복구를 시작한다.
 */
export function useAuth() {
  const status = useSyncExternalStore(subscribeAuth, getAuthStatus)

  useEffect(() => {
    if (status === 'checking') void restoreSession()
  }, [status])

  return { status, isAuthenticated: status === 'authenticated' }
}

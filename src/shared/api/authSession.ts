import type { ApiResponse } from '../types/api'
import type { AuthStatus, RefreshResult, TokenData } from '../types/auth'
import { apiUrl } from './apiUrl'

/*
 * 로그인 상태 저장소.
 * 액세스 토큰은 XSS로 새지 않도록 localStorage가 아닌 메모리(모듈 변수)에만 둔다.
 * 리프레시 토큰은 HttpOnly 쿠키라 JS가 읽지 않고, 재발급 요청에 브라우저가 실어 보낸다.
 */
let accessToken: string | null = null
let status: AuthStatus = 'checking'
const listeners = new Set<() => void>()

// 진행 중인 재발급 요청. 동시에 여러 곳에서 불러도 요청은 하나만 보낸다.
let refreshing: Promise<RefreshResult> | null = null
// 앱 시작 시 세션 복구는 한 번만 한다.
let restoring: Promise<AuthStatus> | null = null

function setStatus(next: AuthStatus) {
  if (status === next) return
  status = next
  listeners.forEach((listener) => listener())
}

/** 로그인 상태가 바뀌면 listener를 부른다. useSyncExternalStore용 */
export function subscribeAuth(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getAuthStatus() {
  return status
}

export function getAccessToken() {
  return accessToken
}

/** 로그인 성공 응답의 액세스 토큰을 저장한다. */
export function setAccessToken(token: string) {
  accessToken = token
  setStatus('authenticated')
}

/** 로그아웃·탈퇴·세션 만료 시 메모리의 로그인 상태를 비운다. */
export function clearSession() {
  accessToken = null
  setStatus('guest')
}

/*
 * 재발급은 리프레시 토큰을 교체하므로 두 요청이 겹치면 뒤의 요청이 옛 토큰으로 401을 받는다.
 * 탭이 여러 개여도 한 번에 하나만 보내도록 Web Locks로 브라우저 전체에서 순서를 맞춘다.
 * (지원하지 않는 브라우저에서는 같은 탭 안의 중복만 막는다.)
 */
function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator === 'undefined' || !navigator.locks) return task()

  // 잠금은 task가 끝날 때까지 유지되고, 결과는 바깥 Promise로 그대로 전달한다.
  return new Promise<T>((resolve, reject) => {
    navigator.locks
      .request('auth-refresh', () => task().then(resolve, reject))
      .catch(reject)
  })
}

async function requestRefresh(request: typeof fetch): Promise<RefreshResult> {
  // 재발급을 기다리는 사이 로그인해 새 토큰이 생기면, 늦게 온 401이 그 토큰을 지우지 않게 한다.
  const tokenAtStart = accessToken
  try {
    // 액세스 토큰 없이 쿠키만으로 요청한다. 운영은 다른 도메인이라 credentials가 필요하다.
    const response = await request(apiUrl('/api/auth/refresh'), {
      method: 'POST',
      credentials: 'include',
    })

    if (response.status === 401) {
      if (accessToken === tokenAtStart) clearSession()
      return { status: 'expired' }
    }
    if (!response.ok) return { status: 'failed' }

    const result: ApiResponse<TokenData | null> = await response.json()
    const token = result?.data?.accessToken
    if (result?.success !== true || typeof token !== 'string') {
      return { status: 'failed' }
    }

    setAccessToken(token)
    return { status: 'refreshed', accessToken: token }
  } catch {
    return { status: 'failed' }
  }
}

/**
 * 리프레시 쿠키로 새 액세스 토큰을 받는다.
 * 이미 재발급 중이면 새 요청을 보내지 않고 진행 중인 결과를 함께 기다린다.
 */
export function refreshAccessToken(request: typeof fetch = fetch) {
  refreshing ??= withRefreshLock(() => requestRefresh(request)).finally(() => {
    refreshing = null
  })
  return refreshing
}

/**
 * 새로고침 직후 메모리 토큰이 없으므로 재발급으로 세션을 되살린다.
 * 여러 화면·StrictMode에서 불러도 실제 요청은 한 번이다.
 */
export function restoreSession(request: typeof fetch = fetch) {
  restoring ??= (async () => {
    if (accessToken) return status
    const result = await refreshAccessToken(request)
    // 네트워크 오류로 확인하지 못해도 화면이 멈추지 않도록 비로그인으로 둔다.
    if (result.status !== 'refreshed' && !accessToken) setStatus('guest')
    return status
  })()
  return restoring
}

import { redirectToLogin } from '../utils/loginRedirect'
import { apiUrl } from './apiUrl'
import {
  getAccessToken,
  getAuthStatus,
  refreshAccessToken,
  restoreSession,
} from './authSession'

const REFRESH_PATH = '/api/auth/refresh'
const PUBLIC_AUTH_PATHS = new Set([
  '/api/auth/login',
  '/api/auth/signup',
  '/api/members/availability',
])

// 백엔드 API 요청인지 확인한다. 다른 사이트로 가는 요청에는 토큰을 붙이지 않는다.
function isApiRequest(url: URL) {
  const apiOrigin = new URL(apiUrl('/'), window.location.href).origin
  return url.origin === apiOrigin && url.pathname.startsWith('/api/')
}

/**
 * 인증이 필요한 요청에 쓰는 fetch. fetch와 같은 모양이라 화면의 request props로 넘길 수 있다.
 * 1. 새로고침 직후라면 세션 복구를 기다린 뒤 보낸다.
 * 2. 백엔드 요청에 Authorization: Bearer 와 쿠키(credentials)를 붙인다.
 * 3. 401이면 재발급(진행 중이면 함께 대기) 후 한 번만 다시 보낸다.
 * 4. 로그인 상태였는데 재발급까지 실패하면 로그인 화면으로 보낸다.
 */
export const authFetch: typeof fetch = async (input, init) => {
  const base = new Request(input, init)
  const url = new URL(base.url)

  // 백엔드가 아닌 요청과 재발급 요청은 그대로 보낸다.
  if (!isApiRequest(url) || url.pathname === REFRESH_PATH) return fetch(base)

  if (getAuthStatus() === 'checking') await restoreSession()

  const sentToken = getAccessToken()
  // 본문은 한 번만 읽을 수 있으므로 재시도용으로 복사본을 보낸다.
  const response = await fetch(withAuth(base.clone(), sentToken))
  if (response.status !== 401) return response

  // 공개 인증 요청의 401은 입력 오류로 처리하고, 보호 API의 401은 로그인으로 보낸다.
  if (!sentToken) {
    if (!PUBLIC_AUTH_PATHS.has(url.pathname)) redirectToLogin()
    return response
  }

  // 기다리는 사이 다른 요청이 이미 토큰을 바꿨으면 재발급하지 않고 그 토큰을 쓴다.
  const currentToken = getAccessToken()
  let nextToken = currentToken !== sentToken ? currentToken : null
  if (!nextToken) {
    const result = await refreshAccessToken()
    if (result.status === 'refreshed') nextToken = result.accessToken
    // 로그인 중이던 사용자의 세션이 끝났을 때만 로그인 화면으로 보낸다.
    else if (result.status === 'expired') redirectToLogin()
  }

  return nextToken ? fetch(withAuth(base, nextToken)) : response
}

// 토큰과 쿠키를 붙인 요청을 만든다. 운영은 API가 다른 도메인이라 credentials가 필요하다.
function withAuth(request: Request, token: string | null) {
  const headers = new Headers(request.headers)
  if (token) headers.set('Authorization', 'Bearer ' + token)
  return new Request(request, { headers, credentials: 'include' })
}

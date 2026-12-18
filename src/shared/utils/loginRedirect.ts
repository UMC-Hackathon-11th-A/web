export const LOGIN_PATH = '/login'

/** 로그인 후 돌아올 현재 주소를 담은 로그인 화면 주소 */
export function buildLoginPath(returnPath: string) {
  if (!isSafePath(returnPath) || returnPath.startsWith(LOGIN_PATH)) {
    return LOGIN_PATH
  }
  return LOGIN_PATH + '?redirect=' + encodeURIComponent(returnPath)
}

/**
 * 로그인 화면 주소의 redirect 값을 읽는다.
 * 다른 사이트로 보내는 주소(//evil.com, https://…)는 버리고 홈으로 보낸다.
 */
export function readRedirectPath(search: string) {
  const path = new URLSearchParams(search).get('redirect') ?? ''
  return isSafePath(path) ? path : '/'
}

// 같은 사이트 안의 경로만 허용한다.
function isSafePath(path: string) {
  return path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')
}

/** 지금 보고 있는 화면을 기억한 채 로그인 화면으로 보낸다. */
export function redirectToLogin() {
  const { pathname, search } = window.location
  if (pathname.startsWith(LOGIN_PATH)) return
  window.location.assign(buildLoginPath(pathname + search))
}

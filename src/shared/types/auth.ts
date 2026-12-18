/**
 * 화면이 보는 로그인 상태.
 * checking: 새로고침 직후 리프레시 쿠키로 세션을 복구하는 중
 * authenticated: 메모리에 액세스 토큰이 있음
 * guest: 로그인하지 않았거나 세션이 끝남
 */
export type AuthStatus = 'checking' | 'authenticated' | 'guest'

/**
 * 토큰 재발급 결과.
 * refreshed: 새 토큰을 받음 / expired: 서버가 401로 세션 종료를 알림 / failed: 네트워크·서버 오류
 */
export type RefreshResult =
  | { status: 'refreshed'; accessToken: string }
  | { status: 'expired' | 'failed' }

/** 토큰 재발급(POST /api/auth/refresh) 성공 응답의 data */
export interface TokenData {
  accessToken: string
  tokenType: 'Bearer'
}

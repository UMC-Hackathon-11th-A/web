import { apiUrl } from '../../../shared/api/apiUrl'
import { authFetch } from '../../../shared/api/authFetch'
import { clearSession, getAccessToken } from '../../../shared/api/authSession'
import type { ApiResponse } from '../../../shared/types/api'
import type {
  AuthApiResult,
  AvailabilityField,
  LoginData,
  LoginRequest,
  SignupRequest,
} from '../types/auth'

/*
 * 인증 API 호출 모음.
 * 리프레시 쿠키를 주고받는 요청(로그인·로그아웃·탈퇴)은 운영에서 API가 다른 도메인이므로
 * credentials: 'include'로 보낸다. 로컬 프록시(같은 출처)에서도 그대로 동작한다.
 */
async function send<T>(
  path: string,
  init: RequestInit,
  request: typeof fetch,
): Promise<AuthApiResult<T>> {
  let response: Response
  try {
    response = await request(apiUrl(path), { credentials: 'include', ...init })
  } catch (error) {
    // 화면을 떠나 요청을 취소한 경우는 호출한 쪽에서 무시한다.
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    return { status: 'network' }
  }

  const result: Partial<ApiResponse<T>> | null = await response
    .json()
    .catch(() => null)

  // 공통 응답의 success: true일 때만 성공으로 본다. 본문 없는 204는 성공으로 둔다.
  // (프록시·주소 설정이 틀려 HTML이 200으로 오는 경우를 가입 성공으로 착각하지 않기 위해)
  if (response.ok && (result?.success === true || response.status === 204)) {
    return { status: 'ok', data: result?.data as T }
  }
  return {
    status: 'error',
    httpStatus: response.status,
    code: result?.code ?? '',
    message: result?.message ?? '',
  }
}

const JSON_HEADERS = { 'Content-Type': 'application/json' }

/** 로그인 (A105). 성공하면 액세스 토큰은 본문으로, 리프레시 토큰은 쿠키로 받는다. */
export function login(body: LoginRequest, request: typeof fetch = fetch) {
  return send<LoginData>(
    '/api/auth/login',
    { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(body) },
    request,
  )
}

/** 회원가입 (A101~A104) */
export function signup(body: SignupRequest, request: typeof fetch = fetch) {
  return send<{ memberId: number }>(
    '/api/auth/signup',
    { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(body) },
    request,
  )
}

/** 아이디·닉네임 사용 가능 여부. 이미 쓰는 값이어도 200이며 available:false다. */
export function checkAvailability(
  field: AvailabilityField,
  value: string,
  signal?: AbortSignal,
  request: typeof fetch = fetch,
) {
  const query = new URLSearchParams({ [field]: value })
  return send<{ available: boolean }>(
    '/api/members/availability?' + query.toString(),
    { signal },
    request,
  )
}

/**
 * 로그아웃 (M106). 현재 기기의 세션만 끝낸다.
 * 401이어도 이미 로그아웃된 것이므로 성공으로 보고, 응답과 상관없이 화면의 로그인 상태를 비운다.
 */
export async function logout(request: typeof fetch = fetch) {
  const token = getAccessToken()
  try {
    if (token) {
      await send<null>(
        '/api/auth/logout',
        { method: 'POST', headers: { Authorization: 'Bearer ' + token } },
        request,
      )
    }
  } finally {
    clearSession()
  }
}

/**
 * 회원 탈퇴 (M106). 모든 기기의 세션이 끝나고 리프레시 쿠키가 삭제된다.
 * 성공이나 401(이미 탈퇴·세션 없음)이면 로그인 상태를 비운다.
 */
export async function withdraw(request: typeof fetch = authFetch) {
  const result = await send<null>('/api/members/me', { method: 'DELETE' }, request)
  if (
    result.status === 'ok' ||
    (result.status === 'error' && result.httpStatus === 401)
  ) {
    clearSession()
  }
  return result
}

/** 로그인 요청 (POST /api/auth/login) */
export interface LoginRequest {
  loginId: string
  password: string
}

/** 로그인 성공 응답의 data */
export interface LoginData {
  accessToken: string
  tokenType: 'Bearer'
  memberId: number
  nickname: string
}

/** 회원가입 요청 (POST /api/auth/signup) */
export interface SignupRequest {
  loginId: string
  password: string
  passwordConfirm: string
  nickname: string
}

/** 중복 확인 대상 (GET /api/members/availability?loginId= | ?nickname=) */
export type AvailabilityField = 'loginId' | 'nickname'

/**
 * 인증 API 호출 결과.
 * ok: 성공 / error: 서버가 오류 코드로 거절 / network: 응답을 받지 못함
 */
export type AuthApiResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'error'; httpStatus: number; code: string; message: string }
  | { status: 'network' }

/** 회원가입 입력칸 이름 */
export type SignupFieldName =
  | 'loginId'
  | 'password'
  | 'passwordConfirm'
  | 'nickname'

/** 입력칸 아래 안내 문구와 색 (TextField의 hint·state) */
export interface FieldFeedback {
  state: 'default' | 'error' | 'success'
  hint?: string
}

/** 중복 확인 상태. 값이 바뀌면 idle로 돌아가 다시 확인해야 한다. */
export type AvailabilityState =
  | { status: 'idle' | 'checking' | 'failed' }
  | { status: 'available' | 'taken'; value: string }
  | { status: 'invalid'; message: string }

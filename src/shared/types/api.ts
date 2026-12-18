/** 백엔드 공통 응답 형식. 성공·실패 모두 같은 모양으로 온다. */
export interface ApiResponse<T> {
  success: boolean
  // 성공은 'OK', 실패는 ApiErrorCode 중 하나 (명세에 코드가 늘어도 받을 수 있게 string)
  code: string
  message: string
  data: T
}

/** 백엔드가 돌려주는 오류 코드 (API 명세서 공통 오류 표 기준) */
export type ApiErrorCode =
  | 'INVALID_INPUT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'LOGIN_FAILED'
  | 'LOGIN_LOCKED'
  | 'LOGIN_ID_DUPLICATED'
  | 'NICKNAME_DUPLICATED'
  | 'PASSWORD_SAME_AS_LOGIN_ID'
  | 'PASSWORD_MISMATCH'
  | 'NICKNAME_FORBIDDEN_WORD'
  | 'INTERNAL_ERROR'

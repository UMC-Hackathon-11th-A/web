import { useCallback, useEffect, useRef, useState } from 'react'
import { checkAvailability } from '../api/authApi'
import type { AvailabilityField, AvailabilityState } from '../types/auth'

/**
 * 아이디·닉네임 중복 확인. 회원가입과 프로필 변경(닉네임)에서 함께 쓴다.
 * 확인한 값과 지금 입력값이 다르면 결과를 버리도록 value를 함께 기억한다.
 */
export function useAvailabilityCheck(
  field: AvailabilityField,
  request: typeof fetch = fetch,
) {
  const [state, setState] = useState<AvailabilityState>({ status: 'idle' })
  const controllerRef = useRef<AbortController | null>(null)

  // 화면을 떠나면 진행 중인 확인 요청을 취소한다.
  useEffect(() => () => controllerRef.current?.abort(), [])

  const check = useCallback(
    async (value: string) => {
      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller
      setState({ status: 'checking' })

      try {
        const result = await checkAvailability(
          field,
          value,
          controller.signal,
          request,
        )
        if (result.status === 'ok') {
          setState({
            status: result.data?.available ? 'available' : 'taken',
            value,
          })
        } else if (result.status === 'error' && result.httpStatus === 400) {
          // 서버가 형식 오류로 거절하면 서버 문구를 그대로 보여 준다.
          setState({ status: 'invalid', message: result.message })
        } else {
          setState({ status: 'failed' })
        }
      } catch {
        // 취소된 요청은 무시한다.
      }
    },
    [field, request],
  )

  /** 입력값이 바뀌면 이전 확인 결과를 지운다. */
  const reset = useCallback(() => {
    controllerRef.current?.abort()
    setState({ status: 'idle' })
  }, [])

  return { state, check, reset }
}

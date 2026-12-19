import { useState, type FormEvent } from 'react'
import { signup } from '../api/authApi'
import type {
  AvailabilityState,
  FieldFeedback,
  SignupFieldName as FieldName,
} from '../types/auth'
import { useAvailabilityCheck } from './useAvailabilityCheck'

/*
 * 가입 입력 규칙 (API 명세 회원가입 기준. 서버도 다시 검증한다)
 * 아이디: 영문 소문자·숫자 4~8자
 * 비밀번호: 8~20자, 영문과 숫자 포함, 공백 없는 ASCII 특수문자 허용, 아이디와 달라야 함
 * 닉네임: 한글(완성형)·영문·숫자 2~10자. 자음·모음만 쓴 글자는 허용하지 않는다.
 */
const LOGIN_ID_PATTERN = /^[a-z0-9]{4,8}$/
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)[\x21-\x7E]{8,20}$/
const NICKNAME_PATTERN = /^[가-힣A-Za-z0-9]{2,10}$/

const SIGNUP_HINT = {
  loginId: '영문 소문자·숫자 4~8자',
  password: '8~20자, 영문과 숫자 포함',
  nickname: '한글·영문·숫자 2~10자',
}

// 서버가 가입을 거절했을 때 해당 칸에 보여 줄 문구
const SIGNUP_ERROR: Record<string, { field: FieldName; message: string }> = {
  LOGIN_ID_DUPLICATED: { field: 'loginId', message: '이미 사용 중인 아이디예요' },
  NICKNAME_DUPLICATED: { field: 'nickname', message: '이미 사용 중인 닉네임이에요' },
  NICKNAME_FORBIDDEN_WORD: { field: 'nickname', message: '사용할 수 없는 닉네임이에요' },
  PASSWORD_SAME_AS_LOGIN_ID: {
    field: 'password',
    message: '아이디와 다른 비밀번호를 써 주세요',
  },
  PASSWORD_MISMATCH: {
    field: 'passwordConfirm',
    message: '비밀번호가 일치하지 않아요',
  },
}

function passwordFeedback(password: string, loginId: string): FieldFeedback {
  if (password === '') return { state: 'default', hint: SIGNUP_HINT.password }
  if (!PASSWORD_PATTERN.test(password)) {
    return { state: 'error', hint: '영문과 숫자를 포함해 8~20자로 입력해 주세요' }
  }
  if (password === loginId) {
    return { state: 'error', hint: '아이디와 다른 비밀번호를 써 주세요' }
  }
  return { state: 'default', hint: SIGNUP_HINT.password }
}

function availabilityFeedback(
  state: AvailabilityState,
  value: string,
  isFormatValid: boolean,
  labels: { available: string; taken: string; formatError: string; hint: string },
): FieldFeedback {
  if (value === '') return { state: 'default', hint: labels.hint }
  if (!isFormatValid) return { state: 'error', hint: labels.formatError }
  if (state.status === 'checking') return { state: 'default', hint: labels.hint }
  if (state.status === 'invalid') return { state: 'error', hint: state.message }
  if (state.status === 'failed') {
    return { state: 'error', hint: '확인하지 못했어요. 다시 눌러 주세요' }
  }
  if (state.status === 'available' && state.value === value) {
    return { state: 'success', hint: labels.available }
  }
  if (state.status === 'taken' && state.value === value) {
    return { state: 'error', hint: labels.taken }
  }
  return { state: 'default', hint: '중복확인을 눌러 주세요' }
}

/** E-002 회원가입 입력·검증·중복 확인·제출 상태 */
export function useSignupForm(request: typeof fetch = fetch) {
  const [values, setValues] = useState<Record<FieldName, string>>({
    loginId: '',
    password: '',
    passwordConfirm: '',
    nickname: '',
  })
  // 서버가 거절한 이유. 해당 칸을 고치면 지운다.
  const [serverError, setServerError] = useState<{
    field: FieldName
    message: string
  } | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const loginIdCheck = useAvailabilityCheck('loginId', request)
  const nicknameCheck = useAvailabilityCheck('nickname', request)

  const isLoginIdValid = LOGIN_ID_PATTERN.test(values.loginId)
  const isNicknameValid = NICKNAME_PATTERN.test(values.nickname)
  const isPasswordValid =
    PASSWORD_PATTERN.test(values.password) && values.password !== values.loginId
  const isConfirmValid =
    values.passwordConfirm !== '' && values.passwordConfirm === values.password

  const isLoginIdAvailable =
    loginIdCheck.state.status === 'available' &&
    loginIdCheck.state.value === values.loginId
  const isNicknameAvailable =
    nicknameCheck.state.status === 'available' &&
    nicknameCheck.state.value === values.nickname

  const canSubmit =
    isLoginIdValid &&
    isLoginIdAvailable &&
    isPasswordValid &&
    isConfirmValid &&
    isNicknameValid &&
    isNicknameAvailable &&
    serverError === null &&
    !isSubmitting

  function handleChange(field: FieldName, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
    setFormError(null)
    if (serverError?.field === field) setServerError(null)
    // 확인한 뒤 값을 고치면 다시 확인해야 한다.
    if (field === 'loginId') loginIdCheck.reset()
    if (field === 'nickname') nicknameCheck.reset()
  }

  function withServerError(field: FieldName, feedback: FieldFeedback) {
    return serverError?.field === field
      ? { state: 'error' as const, hint: serverError.message }
      : feedback
  }

  const feedback: Record<FieldName, FieldFeedback> = {
    loginId: withServerError(
      'loginId',
      availabilityFeedback(loginIdCheck.state, values.loginId, isLoginIdValid, {
        available: '사용 가능한 아이디예요',
        taken: '이미 사용 중인 아이디예요',
        formatError: '아이디는 ' + SIGNUP_HINT.loginId + '로 입력해 주세요',
        hint: SIGNUP_HINT.loginId,
      }),
    ),
    password: withServerError(
      'password',
      passwordFeedback(values.password, values.loginId),
    ),
    passwordConfirm: withServerError(
      'passwordConfirm',
      values.passwordConfirm === ''
        ? { state: 'default' }
        : isConfirmValid
          ? { state: 'success', hint: '비밀번호가 일치해요' }
          : { state: 'error', hint: '비밀번호가 일치하지 않아요' },
    ),
    nickname: withServerError(
      'nickname',
      availabilityFeedback(nicknameCheck.state, values.nickname, isNicknameValid, {
        available: '사용할 수 있는 닉네임이에요',
        taken: '이미 사용 중인 닉네임이에요',
        formatError: '닉네임은 ' + SIGNUP_HINT.nickname + '로 입력해 주세요',
        hint: SIGNUP_HINT.nickname,
      }),
    ),
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // 요청 중 연타로 같은 가입을 여러 번 보내지 않는다.
    if (!canSubmit) return

    setIsSubmitting(true)
    const result = await signup(values, request)

    if (result.status === 'ok') {
      // 가입 후에는 로그인 화면으로 보낸다(명세: 자동 로그인 없음). 돌아갈 주소는 유지한다.
      window.location.assign('/login' + window.location.search)
      return
    }

    setIsSubmitting(false)
    const known = result.status === 'error' ? SIGNUP_ERROR[result.code] : undefined
    if (known) setServerError(known)
    else if (result.status === 'error' && result.httpStatus === 400) {
      setFormError('입력값을 확인해 주세요')
    } else setFormError('연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요')
  }

  return {
    values,
    feedback,
    formError,
    isSubmitting,
    canSubmit,
    isCheckingLoginId: loginIdCheck.state.status === 'checking',
    isCheckingNickname: nicknameCheck.state.status === 'checking',
    canCheckLoginId: isLoginIdValid && loginIdCheck.state.status !== 'checking',
    canCheckNickname: isNicknameValid && nicknameCheck.state.status !== 'checking',
    handleChange,
    handleCheckLoginId: () => loginIdCheck.check(values.loginId),
    handleCheckNickname: () => nicknameCheck.check(values.nickname),
    handleSubmit,
  }
}

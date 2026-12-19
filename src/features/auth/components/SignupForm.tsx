import { Button } from '../../../shared/components/Button'
import { Spinner } from '../../../shared/components/Spinner'
import { TextField } from '../../../shared/components/TextField'
import { useSignupForm } from '../hooks/useSignupForm'
import { AvailabilityButton } from './AvailabilityButton'

/**
 * E-002 회원가입 입력 영역.
 * 모든 칸이 규칙에 맞고 아이디·닉네임 중복확인을 마쳐야 하단 버튼이 켜진다.
 */
export function SignupForm({ request }: { request?: typeof fetch }) {
  const form = useSignupForm(request)

  return (
    <form
      className="flex min-h-full flex-1 flex-col"
      noValidate
      onSubmit={form.handleSubmit}
    >
      <div className="grid gap-6 py-6">
        <TextField
          label="아이디"
          placeholder="아이디 입력"
          autoComplete="username"
          autoCapitalize="none"
          maxLength={8}
          value={form.values.loginId}
          state={form.feedback.loginId.state}
          hint={form.feedback.loginId.hint}
          onChange={(event) =>
            form.handleChange('loginId', event.currentTarget.value)
          }
          action={
            <AvailabilityButton
              checking={form.isCheckingLoginId}
              disabled={!form.canCheckLoginId}
              onClick={form.handleCheckLoginId}
            />
          }
        />
        <TextField
          label="비밀번호"
          type="password"
          placeholder="비밀번호 입력"
          autoComplete="new-password"
          maxLength={20}
          value={form.values.password}
          state={form.feedback.password.state}
          hint={form.feedback.password.hint}
          onChange={(event) =>
            form.handleChange('password', event.currentTarget.value)
          }
        />
        <TextField
          label="비밀번호 확인"
          type="password"
          placeholder="비밀번호 다시 입력"
          autoComplete="new-password"
          maxLength={20}
          value={form.values.passwordConfirm}
          state={form.feedback.passwordConfirm.state}
          hint={form.feedback.passwordConfirm.hint}
          onChange={(event) =>
            form.handleChange('passwordConfirm', event.currentTarget.value)
          }
        />
        <TextField
          label="닉네임"
          placeholder="닉네임 입력"
          autoComplete="nickname"
          maxLength={10}
          value={form.values.nickname}
          state={form.feedback.nickname.state}
          hint={form.feedback.nickname.hint}
          onChange={(event) =>
            form.handleChange('nickname', event.currentTarget.value)
          }
          action={
            <AvailabilityButton
              checking={form.isCheckingNickname}
              disabled={!form.canCheckNickname}
              onClick={form.handleCheckNickname}
            />
          }
        />
      </div>
      {/* 하단 고정 가입 버튼 */}
      <div className="mt-auto grid gap-2 pt-4 pb-8">
        {form.formError && (
          <p role="alert" className="m-0 text-[12px] text-ui-danger">
            {form.formError}
          </p>
        )}
        <Button type="submit" disabled={!form.canSubmit}>
          {form.isSubmitting ? <Spinner label="회원가입 중">가입하고 시작하기</Spinner> : '가입하고 시작하기'}
        </Button>
      </div>
    </form>
  )
}

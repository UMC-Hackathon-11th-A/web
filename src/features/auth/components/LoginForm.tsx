import { Button } from '../../../shared/components/Button'
import { Spinner } from '../../../shared/components/Spinner'
import { TextField } from '../../../shared/components/TextField'
import { useLoginForm } from '../hooks/useLoginForm'

/** E-001 로그인 입력 영역. 실패하면 비밀번호 칸 아래에 이유를 보여 준다. */
export function LoginForm({ request }: { request?: typeof fetch }) {
  const form = useLoginForm(request)
  const hasError = form.errorMessage !== null

  return (
    <form className="grid gap-3" noValidate onSubmit={form.handleSubmit}>
      <TextField
        label="아이디"
        hideLabel
        placeholder="아이디"
        autoComplete="username"
        autoCapitalize="none"
        value={form.loginId}
        onChange={(event) => form.handleLoginIdChange(event.currentTarget.value)}
      />
      <TextField
        label="비밀번호"
        hideLabel
        type="password"
        placeholder="비밀번호"
        autoComplete="current-password"
        value={form.password}
        state={hasError ? 'error' : 'default'}
        hint={form.errorMessage ?? undefined}
        onChange={(event) => form.handlePasswordChange(event.currentTarget.value)}
      />
      {/* 로그인·회원가입 버튼 */}
      <div className="grid gap-2 pt-2">
        <Button type="submit" disabled={!form.canSubmit}>
          {form.isSubmitting ? <Spinner label="로그인 중">로그인</Spinner> : '로그인'}
        </Button>
        <Button
          variant="ghost"
          className="border-transparent"
          onClick={() =>
            window.location.assign('/signup' + window.location.search)
          }
        >
          회원가입
        </Button>
      </div>
    </form>
  )
}

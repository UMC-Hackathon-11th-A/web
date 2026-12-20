import { useEffect } from 'react'
import { AuthBrand } from '../../features/auth/components/AuthBrand'
import { LoginForm } from '../../features/auth/components/LoginForm'
import { AppFrame } from '../../shared/components/AppFrame'
import { useAuth } from '../../shared/hooks/useAuth'
import { readRedirectPath } from '../../shared/utils/loginRedirect'
import { navigateTo } from '../../shared/utils/navigation'

/** E-001 로그인. 상단 바·탭 없이 가운데에 로고와 입력칸을 둔다. */
export function LoginPage({ request }: { request?: typeof fetch }) {
  const { status } = useAuth()

  // 페이지를 다시 로드하면 메모리에 저장한 액세스 토큰이 사라진다.
  useEffect(() => {
    if (status === 'authenticated') {
      navigateTo(readRedirectPath(window.location.search), { replace: true })
    }
  }, [status])

  return (
    <AppFrame bodyClassName="flex flex-col justify-center gap-8 py-8">
      <AuthBrand />
      <LoginForm request={request} />
    </AppFrame>
  )
}

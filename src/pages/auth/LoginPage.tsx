import { useEffect } from 'react'
import { AuthBrand } from '../../features/auth/components/AuthBrand'
import { LoginForm } from '../../features/auth/components/LoginForm'
import { AppFrame } from '../../shared/components/AppFrame'
import { StatusBar } from '../../shared/components/StatusBar'
import { useAuth } from '../../shared/hooks/useAuth'
import { readRedirectPath } from '../../shared/utils/loginRedirect'

/** E-001 로그인. 상단 바·탭 없이 가운데에 로고와 입력칸을 둔다. */
export function LoginPage({ request }: { request?: typeof fetch }) {
  const { status } = useAuth()

  // 이미 로그인한 상태로 들어오면 원래 가려던 화면으로 보낸다.
  useEffect(() => {
    if (status === 'authenticated') {
      window.location.replace(readRedirectPath(window.location.search))
    }
  }, [status])

  return (
    <AppFrame
      mobileStatusBar={<StatusBar />}
      bodyClassName="flex flex-col justify-center gap-8 py-8"
    >
      <AuthBrand />
      <LoginForm request={request} />
    </AppFrame>
  )
}

import { SignupForm } from '../../features/auth/components/SignupForm'
import { AppFrame } from '../../shared/components/AppFrame'
import { StatusBar } from '../../shared/components/StatusBar'
import { TopBar } from '../../shared/components/TopBar'

// 이전 화면이 없으면(주소로 바로 들어온 경우) 로그인 화면으로 돌아간다.
function handleBack() {
  if (window.history.length > 1) window.history.back()
  else window.location.assign('/login')
}

/** E-002 회원가입. 뒤로 가기 상단 바와 하단 고정 가입 버튼. */
export function SignupPage({ request }: { request?: typeof fetch }) {
  return (
    <AppFrame
      mobileStatusBar={<StatusBar />}
      header={
        <TopBar
          variant="back"
          title="회원가입"
          className="border-b-0"
          onBack={handleBack}
        />
      }
      bodyClassName="flex flex-col"
    >
      <SignupForm request={request} />
    </AppFrame>
  )
}

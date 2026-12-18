import { useState } from 'react'
import { useLogout } from '../../features/auth/hooks/useLogout'
import { MenuRow } from '../../shared/components/MenuRow'
import { PageHeader } from '../../shared/components/PageHeader'
import { RequireAuth } from '../../shared/components/RequireAuth'
import { StatusMessage } from '../../shared/components/StatusMessage'

// Figma 기준 표시 버전. 배포 버전 관리가 정해지면 빌드 값으로 바꾼다.
const APP_VERSION = '1.0.0'

// 이전 화면이 없으면 마이 탭으로 돌아간다.
function handleBack() {
  if (window.history.length > 1) window.history.back()
  else window.location.assign('/my')
}

/** P-137 앱 설정. 안내 문서는 아직 화면이 없어 "준비 중"을 알린다. */
export function AppSettingsPage({
  request,
}: {
  request?: typeof fetch
}) {
  const [notice, setNotice] = useState<string | null>(null)
  const { isLoggingOut, handleLogout } = useLogout(request)

  function handlePreparing(menu: string) {
    setNotice(menu + '은 준비 중이에요.')
  }

  return (
    <RequireAuth>
      <section aria-label="앱 설정">
        <PageHeader title="앱 설정" onBack={handleBack} />
        <div className="grid">
          <MenuRow className="min-h-13" onClick={() => handlePreparing('공지사항')}>
            공지사항
          </MenuRow>
          <MenuRow className="min-h-13" onClick={() => handlePreparing('이용약관')}>
            이용약관
          </MenuRow>
          <MenuRow
            className="min-h-13"
            onClick={() => handlePreparing('개인정보 처리방침')}
          >
            개인정보 처리방침
          </MenuRow>
          <MenuRow
            className="min-h-13 cursor-default"
            value={APP_VERSION}
            showChevron={false}
            aria-disabled="true"
          >
            버전 정보
          </MenuRow>
          {/* 디자인에 없는 로그아웃은 팀 결정으로 앱 설정 맨 아래에 둔다. */}
          <MenuRow
            className="min-h-13"
            tone="danger"
            showChevron={false}
            disabled={isLoggingOut}
            onClick={handleLogout}
          >
            {isLoggingOut ? '로그아웃하는 중' : '로그아웃'}
          </MenuRow>
        </div>
        {notice && <StatusMessage>{notice}</StatusMessage>}
      </section>
    </RequireAuth>
  )
}

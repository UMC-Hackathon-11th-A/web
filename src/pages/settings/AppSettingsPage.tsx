import { useState } from 'react'
import { LogoutMenuRow } from '../../features/auth/components/LogoutMenuRow'
import { MenuRow } from '../../shared/components/MenuRow'
import { PageHeader } from '../../shared/components/PageHeader'
import { navigateTo } from '../../shared/utils/navigation'
import { RequireAuth } from '../../shared/components/RequireAuth'
import { StatusMessage } from '../../shared/components/StatusMessage'

// Figma 기준 표시 버전. 배포 버전 관리가 정해지면 빌드 값으로 바꾼다.
const APP_VERSION = '1.0.0'
const SETTINGS_ROW_CLASS = 'min-h-13 min-[1024px]:[font:inherit]'

// 이전 화면이 없으면 마이 탭으로 돌아간다.
function handleBack() {
  if (window.history.length > 1) window.history.back()
  else navigateTo('/my')
}

/** P-137 앱 설정. 안내 문서는 아직 화면이 없어 "준비 중"을 알린다. */
export function AppSettingsPage({
  request,
}: {
  request?: typeof fetch
}) {
  const [notice, setNotice] = useState<string | null>(null)

  function handlePreparing(menu: string) {
    setNotice(menu + '은 준비 중이에요.')
  }

  return (
    <RequireAuth>
      <section aria-label="앱 설정">
        <PageHeader title="앱 설정" onBack={handleBack} />
        <div className="grid">
          <MenuRow className={SETTINGS_ROW_CLASS} onClick={() => handlePreparing('공지사항')}>
            공지사항
          </MenuRow>
          <MenuRow className={SETTINGS_ROW_CLASS} onClick={() => handlePreparing('이용약관')}>
            이용약관
          </MenuRow>
          <MenuRow
            className={SETTINGS_ROW_CLASS}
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
          <LogoutMenuRow request={request} tone="danger" showChevron={false} />
        </div>
        {notice && <StatusMessage>{notice}</StatusMessage>}
      </section>
    </RequireAuth>
  )
}

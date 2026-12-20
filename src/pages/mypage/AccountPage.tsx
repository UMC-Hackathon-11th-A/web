import { useCallback, useState } from 'react'
import { TAB_ROUTES } from '../../app/routes/routes'
import { WithdrawSheet } from '../../features/auth/components/WithdrawSheet'
import { getMyProfile } from '../../features/mypage/api/myApi'
import { useMyData } from '../../features/mypage/hooks/useMyData'
import { authFetch } from '../../shared/api/authFetch'
import { MenuRow } from '../../shared/components/MenuRow'
import { PageHeader } from '../../shared/components/PageHeader'
import { Skeleton } from '../../shared/components/Skeleton'
import { RetryMessage } from '../../shared/components/StatusMessage'
import { navigateTo } from '../../shared/utils/navigation'

export function AccountPage({ request = authFetch }: { request?: typeof fetch }) {
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false)
  const load = useCallback((signal: AbortSignal) => getMyProfile(signal, request), [request])
  const { state, retry } = useMyData(load)

  return (
    <section aria-label="계정" className="pb-5">
      <PageHeader title="계정" onBack={() => navigateTo(TAB_ROUTES.my)} />
      {state.status === 'failed' ? (
        <RetryMessage onRetry={retry}>내 정보를 불러오지 못했어요.</RetryMessage>
      ) : (
        <div className="flex min-h-13 items-center justify-between border-b border-ui-border">
          <span>아이디</span>
          {state.status === 'loading' ? (
            <div role="status" aria-label="내 정보 불러오는 중"><Skeleton className="h-4 w-20" /></div>
          ) : <span>{state.data.loginId}</span>}
        </div>
      )}
      <MenuRow className="min-h-13 cursor-pointer" tone="danger" onClick={() => setIsWithdrawOpen(true)}>회원 탈퇴</MenuRow>
      <WithdrawSheet open={isWithdrawOpen} onClose={() => setIsWithdrawOpen(false)} request={request} />
    </section>
  )
}

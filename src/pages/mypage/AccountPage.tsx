import { useState } from 'react'
import { TAB_ROUTES } from '../../app/routes/routes'
import { WithdrawSheet } from '../../features/auth/components/WithdrawSheet'
import { MenuRow } from '../../shared/components/MenuRow'
import { PageHeader } from '../../shared/components/PageHeader'

export function AccountPage({ request }: { request?: typeof fetch }) {
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false)

  return (
    <section aria-label="계정" className="pb-5">
      <PageHeader title="계정" onBack={() => window.location.assign(TAB_ROUTES.my)} />
      <MenuRow
        className="min-h-13 cursor-pointer"
        tone="danger"
        onClick={() => setIsWithdrawOpen(true)}
      >
        회원 탈퇴
      </MenuRow>
      <WithdrawSheet
        open={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
        request={request}
      />
    </section>
  )
}

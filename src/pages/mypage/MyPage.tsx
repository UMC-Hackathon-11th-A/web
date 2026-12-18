import { useCallback } from 'react'
import { MY_ROUTES } from '../../app/routes/routes'
import { LogoutMenuRow } from '../../features/auth/components/LogoutMenuRow'
import { getMyOverview } from '../../features/mypage/api/myApi'
import { MyProfileSummary } from '../../features/mypage/components/MyProfileSummary'
import { useMyData } from '../../features/mypage/hooks/useMyData'
import { authFetch } from '../../shared/api/authFetch'
import { MenuRow } from '../../shared/components/MenuRow'
import { navigateTo } from '../../shared/utils/navigation'
import { RetryMessage, StatusMessage } from '../../shared/components/StatusMessage'

const MENU_GROUPS = [
  {
    title: '커뮤니티',
    links: [
      ['내가 쓴 글', MY_ROUTES.trials],
      ['내가 쓴 댓글', MY_ROUTES.opinions],
      ['좋아요 목록', MY_ROUTES.likedOpinions],
      ['칭호', MY_ROUTES.titles],
    ],
  },
  { title: '설정', links: [['계정', MY_ROUTES.account], ['앱 설정', MY_ROUTES.settings]] },
] as const

export function MyPage({ request = authFetch }: { request?: typeof fetch }) {
  const load = useCallback((signal: AbortSignal) => getMyOverview(signal, request), [request])
  const { state, retry } = useMyData(load)

  return (
    <section aria-label="마이페이지" className="pt-4 pb-5">
      {state.status === 'loading' && <StatusMessage>내 정보를 불러오는 중이에요.</StatusMessage>}
      {state.status === 'failed' && <RetryMessage onRetry={retry}>내 정보를 불러오지 못했어요.</RetryMessage>}
      {state.status === 'loaded' && <MyProfileSummary profile={state.data[0]} stats={state.data[1]} />}
      {MENU_GROUPS.map(({ title, links }) => (
        <section className="mt-7" key={title} aria-label={title}>
          <h2 className="m-0 mb-2 text-[12px]/[18px] font-bold text-ui-subtle">{title}</h2>
          {links.map(([label, path]) => (
            <MenuRow key={path} className="min-h-13 cursor-pointer" onClick={() => navigateTo(path)}>
              {label}
            </MenuRow>
          ))}
        </section>
      ))}
      <section className="mt-7" aria-label="기타">
        <h2 className="m-0 mb-2 text-[12px]/[18px] font-bold text-ui-subtle">기타</h2>
        <LogoutMenuRow request={request} />
      </section>
    </section>
  )
}

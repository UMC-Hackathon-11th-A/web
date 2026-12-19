import { useCallback, useRef, useState, type FormEvent } from 'react'
import trophy from '../../assets/ui/885cef9f86f01142.svg'
import checkIcon from '../../assets/ui/0a6f08ac1a8e737e.svg'
import dropdown from '../../assets/ui/b107b73bc7d390a7.svg'
import { MY_ROUTES, TAB_ROUTES } from '../../app/routes/routes'
import { AvailabilityButton } from '../../features/auth/components/AvailabilityButton'
import { WithdrawSheet } from '../../features/auth/components/WithdrawSheet'
import { useAvailabilityCheck } from '../../features/auth/hooks/useAvailabilityCheck'
import { getMyProfile, getMyTitles, updateFeaturedTitle, updateProfile } from '../../features/mypage/api/myApi'
import { useMyData } from '../../features/mypage/hooks/useMyData'
import type { MyProfile, MyTitles } from '../../features/mypage/types/mypage'
import { authFetch } from '../../shared/api/authFetch'
import { BottomSheet } from '../../shared/components/BottomSheet'
import { EditorFrame } from '../../shared/components/EditorFrame'
import { MenuRow } from '../../shared/components/MenuRow'
import { PageHeader } from '../../shared/components/PageHeader'
import { Skeleton } from '../../shared/components/Skeleton'
import { Spinner } from '../../shared/components/Spinner'
import { RetryMessage } from '../../shared/components/StatusMessage'
import { TextField } from '../../shared/components/TextField'
import { TopBar } from '../../shared/components/TopBar'
import { useDesktop } from '../../shared/hooks/useDesktop'
import { navigateTo } from '../../shared/utils/navigation'

function ProfileForm({ profile, titles, request }: {
  profile: MyProfile
  titles: MyTitles | null
  request: typeof fetch
}) {
  const [savedNickname, setSavedNickname] = useState(profile.nickname)
  const [nickname, setNickname] = useState(profile.nickname)
  const [savedTitle, setSavedTitle] = useState(profile.featuredTitle?.titleId ?? null)
  const [titleId, setTitleId] = useState<number | null>(profile.featuredTitle?.titleId ?? null)
  const [message, setMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const savingRef = useRef(false)
  const [isTitleOpen, setIsTitleOpen] = useState(false)
  const check = useAvailabilityCheck('nickname', request)
  const valid = /^[가-힣A-Za-z0-9]{2,10}$/.test(nickname)
  const changedNickname = nickname !== savedNickname
  const checked = check.state.status === 'available' && check.state.value === nickname
  const changedTitle = titles !== null && titleId !== savedTitle && titleId !== null
  const canSave = valid && (!changedNickname || checked) && (changedNickname || changedTitle) && !isSaving

  let hint = '한글·영문·숫자 2~10자'
  if (nickname && !valid) hint = '한글·영문·숫자 2~10자로 입력해 주세요'
  else if (check.state.status === 'available') hint = '사용할 수 있는 닉네임이에요'
  else if (check.state.status === 'taken') hint = '이미 사용 중인 닉네임이에요'
  else if (check.state.status === 'invalid') hint = check.state.message
  else if (check.state.status === 'failed') hint = '확인하지 못했어요. 다시 시도해 주세요'
  else if (changedNickname && check.state.status !== 'checking') hint = '중복확인을 눌러 주세요'
  const hasNicknameError = (!!nickname && !valid) || ['taken', 'invalid', 'failed'].includes(check.state.status)

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave || savingRef.current) return
    savingRef.current = true
    setIsSaving(true)
    setMessage('')
    let nicknameSaved = false
    try {
      if (changedNickname) {
        await updateProfile('', { nickname }, request)
        setSavedNickname(nickname)
        check.reset()
        nicknameSaved = true
      }
      if (changedTitle) {
        await updateFeaturedTitle(titleId, request)
        setSavedTitle(titleId)
      }
      setMessage('프로필을 저장했어요.')
    } catch (error) {
      const reason = error instanceof Error ? error.message : '다시 시도해 주세요.'
      setMessage((nicknameSaved ? '닉네임은 저장됐어요. 대표 칭호는 ' : '') + reason)
    } finally {
      savingRef.current = false
      setIsSaving(false)
    }
  }

  return (
    <EditorFrame header={
      <TopBar variant="close" title="프로필 변경" onClose={() => navigateTo(MY_ROUTES.account)}
        className="gap-2.5 border-b-0 pr-2 pl-3.5 min-[1024px]:px-0"
        action={
          <button type="submit" form="profile-edit" disabled={!canSave} className="h-11 cursor-pointer border-0 bg-transparent px-2 text-[16px]/[24px] font-bold text-ui-primary disabled:cursor-default disabled:text-ui-disabled">
            {isSaving ? <Spinner label="프로필 저장 중">저장</Spinner> : '저장'}
          </button>
        } />
    }>
    <form id="profile-edit" className="grid gap-6 pt-1" onSubmit={handleSave}>
      <TextField
        label="닉네임"
        value={nickname}
        maxLength={10}
        disabled={isSaving}
        onChange={(event) => { setNickname(event.target.value); check.reset(); setMessage('') }}
        hint={hint}
        state={hasNicknameError ? 'error' : checked ? 'success' : 'default'}
        action={
          <AvailabilityButton
            checking={check.state.status === 'checking'}
            disabled={!valid || !changedNickname || isSaving || check.state.status === 'checking'}
            onClick={() => check.check(nickname)}
          />
        }
      />
      {titles && <div className="grid gap-2 text-[14px] font-semibold">
        <span id="featured-title-label">대표 칭호</span>
        <button type="button" aria-labelledby="featured-title-label featured-title-value"
          className="flex min-h-12 items-center justify-between rounded-[12px] border border-ui-border bg-ui-field px-4 text-left text-[16px] font-normal"
          disabled={isSaving} onClick={() => setIsTitleOpen(true)}>
          <span id="featured-title-value">{titles.titles.find((title) => title.titleId === titleId)?.name ?? profile.featuredTitle?.name ?? '칭호를 선택해 주세요'}</span>
          <img src={dropdown} alt="" />
        </button>
        {!titles.titles.some((title) => title.earned) && <span className="text-xs text-ui-subtle">획득한 칭호가 없어요.</span>}
      </div>}
      {message && <p role="status" className="m-0 text-sm">{message}</p>}
    </form>
    {titles && <BottomSheet open={isTitleOpen} title="대표 칭호 선택" onClose={() => setIsTitleOpen(false)}>
      <div className="max-h-[60vh] overflow-y-auto">
        {titles.titles.filter((title) => title.earned).map((title) => (
          <button key={title.titleId} type="button" aria-pressed={title.titleId === titleId}
            className="flex min-h-18 w-full items-center gap-3 border-0 border-b border-solid border-ui-soft bg-white py-3 text-left"
            onClick={() => { setTitleId(title.titleId); setMessage(''); setIsTitleOpen(false) }}>
            <img src={trophy} alt="" />
            <span className="min-w-0 flex-1"><span className="block text-[16px] font-bold">{title.name}</span><span className="block text-[12px] text-ui-subtle">{title.conditionText}</span></span>
            {title.titleId === titleId && <img src={checkIcon} alt="선택됨" />}
          </button>
        ))}
        {!titles.titles.some((title) => title.earned) && <p>획득한 칭호가 없어요.</p>}
      </div>
    </BottomSheet>}
    </EditorFrame>
  )
}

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
      <MenuRow className="min-h-13 cursor-pointer" onClick={() => navigateTo(MY_ROUTES.profileEdit)}>프로필 변경</MenuRow>
      <MenuRow className="min-h-13 cursor-pointer" tone="danger" onClick={() => setIsWithdrawOpen(true)}>회원 탈퇴</MenuRow>
      <WithdrawSheet open={isWithdrawOpen} onClose={() => setIsWithdrawOpen(false)} request={request} />
    </section>
  )
}

export function ProfileEditPage({ request = authFetch }: { request?: typeof fetch }) {
  const isDesktop = useDesktop()
  const load = useCallback((signal: AbortSignal) => Promise.all([
    getMyProfile(signal, request),
    isDesktop ? null : getMyTitles(signal, request),
  ]), [request, isDesktop])
  const { state, retry } = useMyData(load)
  if (state.status === 'loaded') {
    return <ProfileForm profile={state.data[0]} titles={isDesktop ? null : state.data[1]} request={request} />
  }
  return <EditorFrame header={
    <TopBar variant="close" title="프로필 변경" onClose={() => navigateTo(MY_ROUTES.account)}
      className="min-[1024px]:gap-2.5 min-[1024px]:border-b-0 min-[1024px]:px-0" />
  }>
    {state.status === 'loading' ? (
      <div role="status" aria-label="프로필 불러오는 중" className="grid gap-6 pt-1">
        <div className="grid gap-2">
          <Skeleton className="my-1 h-3 w-12" />
          <Skeleton className="h-12 rounded-[12px]" />
          <Skeleton className="h-4 w-32" />
        </div>
        {!isDesktop && <div className="grid gap-2">
          <Skeleton className="my-1 h-3 w-16" />
          <Skeleton className="h-12 rounded-[12px]" />
        </div>}
      </div>
    ) : <RetryMessage onRetry={retry}>내 정보를 불러오지 못했어요.</RetryMessage>}
  </EditorFrame>
}

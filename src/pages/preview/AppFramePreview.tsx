import { useState } from 'react'
import { AppFrame } from '../../shared/components/AppFrame'
import { SearchBox } from '../../shared/components/SearchBox'
import { SectionHeader } from '../../shared/components/SectionHeader'
import { StatusBar } from '../../shared/components/StatusBar'
import { TopBar } from '../../shared/components/TopBar'
import { TopNav, type TopNavTab } from '../../shared/components/TopNav'

const TAB_TITLES: Record<TopNavTab, string> = {
  home: '인기 게시물',
  categories: '카테고리',
  shorts: '숏폼',
  my: '마이',
}

const TRIALS = [
  {
    title: '애인 폰 몰래 보는 거, 의심되면 괜찮다?',
    excerpt: '사귄 지 200일 된 애인이 제 카톡을 3시간째 읽고 답이 없어요.',
    details: '연애 · 판*** · 조회 1,204 · 의견 211',
  },
  {
    title: '더치페이 1원 단위까지 나누는 친구, 정상?',
    excerpt: '밥 먹고 나면 항상 계좌로 37원까지 정확히 보내 달라고 해요.',
    details: '자유 · 감*** · 조회 982 · 의견 164',
  },
  {
    title: '축의금 5만 원 받았는데 10만 원 내야 하나요?',
    excerpt: '제 결혼식 때 5만 원을 낸 동기가 이번에 결혼해요.',
    details: '자유 · 오*** · 조회 2,310 · 의견 407',
  },
  {
    title: '손흥민 vs 메시, 전성기 기준 누가 위?',
    excerpt: '커리어 말고 순수하게 전성기 폼만 놓고 보면 어떨까요?',
    details: '스포츠 · 강*** · 조회 756 · 의견 98',
  },
  {
    title: '회식 2차 안 가면 눈치 보이는 게 맞나요?',
    excerpt: '1차 끝나고 집에 갔더니 다음 날 분위기가 묘했어요.',
    details: '자유 · 퇴*** · 조회 1,587 · 의견 322',
  },
]

export function AppFramePreview() {
  const [activeTab, setActiveTab] = useState<TopNavTab>('home')
  const [search, setSearch] = useState('')
  const [submittedSearch, setSubmittedSearch] = useState('')
  const trials = TRIALS.filter(trial => trial.title.includes(submittedSearch))

  function handleSearchChange(value: string) {
    setSearch(value)
    if (!value) setSubmittedSearch('')
  }

  return (
    <AppFrame
      mobileStatusBar={<StatusBar />}
      header={
        <TopBar>
          <SearchBox
            value={search}
            onChange={handleSearchChange}
            onSearch={setSubmittedSearch}
            placeholder="검색어를 입력하세요"
          />
        </TopBar>
      }
      navigation={<TopNav active={activeTab} onChange={setActiveTab} />}
    >
      <section className="pt-5 pb-6">
        <SectionHeader>{TAB_TITLES[activeTab]}</SectionHeader>
        <ul className="mx-0 mt-2 mb-4 list-none p-0">
          {trials.map(trial => (
            <li key={trial.title} className="border-b border-ui-border py-4">
              <h3 className="m-0 mb-1 text-[15px] font-bold wrap-anywhere text-ui-strong">
                {trial.title}
              </h3>
              <p className="mb-1.5 truncate text-[13px] text-ui-muted">
                {trial.excerpt}
              </p>
              <small className="text-[12px] text-ui-muted">
                {trial.details}
              </small>
            </li>
          ))}
        </ul>
        {trials.length === 0 && <p role="status">검색 결과가 없습니다.</p>}
        <a className="text-[12px] text-ui-primary-dark" href="/components">
          공용 컴포넌트 목록
        </a>
      </section>
    </AppFrame>
  )
}

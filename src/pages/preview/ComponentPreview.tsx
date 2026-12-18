import { useState, type ReactNode } from 'react'
import { Button } from '../../shared/components/Button'
import { Checkbox } from '../../shared/components/Checkbox'
import { Chip } from '../../shared/components/Chip'
import { CommentInput } from '../../shared/components/CommentInput'
import { CommentItem } from '../../shared/components/CommentItem'
import { MenuRow } from '../../shared/components/MenuRow'
import { ReplyToggle } from '../../shared/components/ReplyToggle'
import { ResultBar } from '../../shared/components/ResultBar'
import { SearchBox } from '../../shared/components/SearchBox'
import { SectionHeader } from '../../shared/components/SectionHeader'
import { ShortformAction } from '../../shared/components/ShortformAction'
import { SideMark } from '../../shared/components/SideMark'
import { Sort } from '../../shared/components/Sort'
import { StatusBar } from '../../shared/components/StatusBar'
import { TextArea } from '../../shared/components/TextArea'
import { TextField } from '../../shared/components/TextField'
import { TitleBadge } from '../../shared/components/TitleBadge'
import { TopBar } from '../../shared/components/TopBar'
import { TopNav, type TopNavTab } from '../../shared/components/TopNav'
import { VoteOption } from '../../shared/components/VoteOption'
import { VotePanel } from '../../shared/components/VotePanel'
import { VsVote } from '../../shared/components/VsVote'

const STATUS_CLASS = 'text-[13px] text-ui-muted wrap-anywhere'
const INLINE_CLASS = 'flex flex-wrap items-center gap-2'
const GROUP_WIDTH_CLASS =
  'mx-auto box-border w-[min(100%,1160px)] px-[clamp(16px,4vw,44px)]'

const SORT_OPTIONS = [
  { value: 'recommended', label: '추천순' },
  { value: 'latest', label: '최신순' },
] as const

const VOTE_OPTIONS = [
  { id: 1, label: 'A. 헤어질 만한 사유다', percent: 62, count: 62 },
  { id: 2, label: 'B. 아직은 아니다', percent: 38, count: 38 },
] as const

const SHORTS_OPTIONS = [
  { label: '헤어질 만한 사유다', percent: 62 },
  { label: '아직은 아니다', percent: 38 },
] as const

function Sample({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-[14px] border border-ui-border bg-white p-[clamp(12px,2vw,18px)]">
      <h3 className="m-0 mb-3.5 text-[14px] font-[720] text-ui-primary-dark">
        {name}
      </h3>
      <div className="grid min-w-0 content-start gap-2.5">{children}</div>
    </section>
  )
}

function NavigationSamples() {
  const [tab, setTab] = useState<TopNavTab>('home')
  const [search, setSearch] = useState('')
  const [searchResult, setSearchResult] = useState('')
  const [sort, setSort] = useState<'recommended' | 'latest'>('recommended')

  return (
    <>
      <Sample name="상단 바 · 내비게이션">
        <div className="min-w-0 overflow-hidden rounded-[10px] border border-ui-border">
          <StatusBar />
          <TopBar onWrite={() => setTab('categories')}>
            <SearchBox
              value={search}
              onChange={setSearch}
              onSearch={setSearchResult}
            />
          </TopBar>
          <TopNav active={tab} onChange={setTab} />
        </div>
        {searchResult && <p role="status" className={STATUS_CLASS}>검색어 {searchResult}</p>}
        <div className="min-w-0 overflow-hidden rounded-[10px] border border-ui-border">
          <TopBar
            variant="back"
            title="재판 상세"
            onBack={() => setTab('home')}
          />
          <TopBar
            variant="close"
            title="의견"
            onClose={() => setTab('shorts')}
          />
        </div>
      </Sample>
      <Sample name="구역 제목 · 정렬 · 메뉴">
        <SectionHeader>지금 뜨거운 재판</SectionHeader>
        <div className={INLINE_CLASS}>
          <Sort options={SORT_OPTIONS} value={sort} onChange={setSort} />
          <Sort
            options={SORT_OPTIONS}
            value={sort}
            onChange={setSort}
            variant="select"
            label="정렬 선택"
          />
        </div>
        <div className="min-w-0 overflow-hidden rounded-[10px] border border-ui-border">
          <MenuRow value="8" onClick={() => setTab('my')}>
            내가 쓴 재판
          </MenuRow>
          <MenuRow tone="danger" onClick={() => setTab('my')}>
            회원탈퇴
          </MenuRow>
        </div>
      </Sample>
    </>
  )
}

function InputSamples() {
  const [nickname, setNickname] = useState('새벽감성')
  const [filter, setFilter] = useState('전체')

  return (
    <>
      <Sample name="버튼 · 칩 · 체크박스">
        <div className={INLINE_CLASS}>
          <Button size="medium">등록</Button>
          <Button size="medium" variant="secondary">
            중복 확인
          </Button>
          <Button size="medium" variant="ghost">
            취소
          </Button>
          <Button size="medium" disabled>
            등록 불가
          </Button>
        </div>
        <div className={INLINE_CLASS}>
          {['전체', 'A', 'B'].map((label, index) => (
            <Chip
              key={label}
              selected={filter === label}
              count={[128, 79, 49][index]}
              onClick={() => setFilter(label)}
            >
              {label}
            </Chip>
          ))}
          <SideMark letter="A" mine />
          <SideMark letter="B" />
          <TitleBadge>배짱 장인</TitleBadge>
        </div>
        <Checkbox defaultChecked>선택지를 확인했어요</Checkbox>
      </Sample>
      <Sample name="텍스트 필드 · 본문 입력">
        <TextField
          label="닉네임"
          value={nickname}
          onChange={(event) => setNickname(event.currentTarget.value)}
          onClear={nickname ? () => setNickname('') : undefined}
          state={nickname ? 'success' : 'default'}
          hint={nickname ? '사용 가능한 닉네임입니다' : undefined}
        />
        <TextField
          label="재판 제목"
          defaultValue="같은 제목"
          state="error"
          hint="제목을 확인해 주세요."
        />
        <TextArea label="본문" placeholder="상황을 자세히 적어주세요." />
      </Sample>
    </>
  )
}

function VotingSamples() {
  const [selected, setSelected] = useState<string | number>(1)
  const [hasVoted, setHasVoted] = useState(false)
  const [shortVote, setShortVote] = useState<0 | 1>()

  return (
    <>
      <Sample name="선택지 · 판세">
        <VoteOption
          selected={selected === 1}
          marker="A."
          onClick={() => setSelected(1)}
        >
          헤어질 만한 사유다
        </VoteOption>
        <VoteOption
          selected={selected === 2}
          marker="B."
          onClick={() => setSelected(2)}
        >
          아직은 아니다
        </VoteOption>
        <ResultBar label="A. 헤어질 만한 사유다" percent={62} mine />
        <ResultBar label="B. 아직은 아니다" percent={38} />
      </Sample>
      <Sample name="투표 패널">
        <VotePanel
          options={VOTE_OPTIONS}
          selectedId={selected}
          onSelect={setSelected}
          onVote={() => setHasVoted(true)}
          showResult={hasVoted}
          totalVotes={100}
        />
        {hasVoted && (
          <Button
            variant="ghost"
            size="medium"
            onClick={() => setHasVoted(false)}
          >
            투표 예시 초기화
          </Button>
        )}
      </Sample>
      <Sample name="숏폼 투표 · 의견 열기">
        <VsVote
          options={SHORTS_OPTIONS}
          onVote={setShortVote}
          selectedIndex={shortVote}
          showResult={shortVote !== undefined}
        />
        {shortVote !== undefined && (
          <Button
            variant="ghost"
            size="medium"
            onClick={() => setShortVote(undefined)}
          >
            숏폼 예시 초기화
          </Button>
        )}
        <div className={INLINE_CLASS}>
          <ShortformAction
            label="의견 보기"
            count={128}
            onClick={() =>
              document.getElementById('preview-opinions')?.scrollIntoView()
            }
          />
          <ShortformAction
            label="의견 보기"
            count={128}
            direction="horizontal"
            onClick={() =>
              document.getElementById('preview-opinions')?.scrollIntoView()
            }
          />
        </div>
      </Sample>
    </>
  )
}

function OpinionSamples() {
  const [liked, setLiked] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [comment, setComment] = useState('')
  const [sentComment, setSentComment] = useState('')

  return (
    <>
      <Sample name="의견 · 답글">
        <CommentItem
          author="새벽감성"
          title="배짱 장인"
          timeLabel="2시간 전"
          side={<SideMark letter="A" mine />}
          best
          likeCount={liked ? 43 : 42}
          liked={liked}
          onLike={() => setLiked(!liked)}
          onReply={() => setExpanded(true)}
          replies={
            <>
              <ReplyToggle
                count={1}
                controls="preview-replies"
                expanded={expanded}
                onToggle={() => setExpanded(!expanded)}
              />
              <div id="preview-replies" hidden={!expanded}>
                <CommentItem
                  author="동네배심원"
                  timeLabel="1시간 전"
                  side={<SideMark letter="B" />}
                >
                  상황을 한 번 더 물어보고 판단할 것 같아요.
                </CommentItem>
              </div>
            </>
          }
        >
          3시간이면 충분히 오해가 생길 수 있다고 봐요.
        </CommentItem>
      </Sample>
      <Sample name="의견 작성">
        <CommentInput
          value={comment}
          onChange={setComment}
          onSubmit={(value) => {
            setSentComment(value)
            setComment('')
          }}
        />
        {sentComment && <p role="status" className={STATUS_CLASS}>등록한 의견 · {sentComment}</p>}
        <CommentInput
          value=""
          onChange={setComment}
          onSubmit={setSentComment}
          disabled
          placeholder="투표 후 의견을 작성할 수 있어요"
        />
      </Sample>
    </>
  )
}

export function ComponentPreview() {
  return (
    <main className="component-preview min-w-0 flex-1 bg-[#f5f8f7] text-left font-app text-[15px]/[1.5] tracking-[0] text-ui-text scheme-light">
      <header
        className={`${GROUP_WIDTH_CLASS} border-b border-ui-border pt-[clamp(28px,6vw,60px)] pb-7`}
      >
        <p className="text-[14px] font-bold text-ui-primary-dark">
          도파민 재판소
        </p>
        <h1 className="mt-1 mb-[18px] font-app text-[clamp(28px,5vw,46px)]/[1.14] font-[750] tracking-[-0.05em] text-ui-strong">
          공용 컴포넌트
        </h1>
        <nav className="flex flex-wrap gap-2" aria-label="컴포넌트 모음">
          <a
            className="rounded-[20px] border border-ui-border bg-white px-3 py-[5px] text-[13px] font-[650] text-ui-primary-dark no-underline hover:border-ui-primary"
            href="#preview-base"
          >기본 · 입력</a>
          <a
            className="rounded-[20px] border border-ui-border bg-white px-3 py-[5px] text-[13px] font-[650] text-ui-primary-dark no-underline hover:border-ui-primary"
            href="#preview-navigation"
          >탐색</a>
          <a
            className="rounded-[20px] border border-ui-border bg-white px-3 py-[5px] text-[13px] font-[650] text-ui-primary-dark no-underline hover:border-ui-primary"
            href="#preview-votes"
          >투표</a>
          <a
            className="rounded-[20px] border border-ui-border bg-white px-3 py-[5px] text-[13px] font-[650] text-ui-primary-dark no-underline hover:border-ui-primary"
            href="#preview-opinions"
          >의견</a>
          <a
            className="rounded-[20px] border border-ui-border bg-white px-3 py-[5px] text-[13px] font-[650] text-ui-primary-dark no-underline hover:border-ui-primary"
            href="/components/frame"
          >반응형 앱 프레임</a>
        </nav>
      </header>
      <div className={`${GROUP_WIDTH_CLASS} grid gap-[30px] pt-6 pb-10`}>
        <section id="preview-base" className="min-w-0 scroll-mt-3">
          <h2 className="mb-3 font-app text-[21px]/[1.5] font-[720] text-ui-strong">
            기본 · 입력
          </h2>
          <div className="grid grid-cols-1 items-stretch gap-3 min-[721px]:grid-cols-2">
            <InputSamples />
          </div>
        </section>
        <section id="preview-navigation" className="min-w-0 scroll-mt-3">
          <h2 className="mb-3 font-app text-[21px]/[1.5] font-[720] text-ui-strong">
            탐색
          </h2>
          <div className="grid grid-cols-1 items-stretch gap-3 min-[721px]:grid-cols-2">
            <NavigationSamples />
          </div>
        </section>
        <section id="preview-votes" className="min-w-0 scroll-mt-3">
          <h2 className="mb-3 font-app text-[21px]/[1.5] font-[720] text-ui-strong">
            투표
          </h2>
          <div className="grid grid-cols-1 items-stretch gap-3 min-[721px]:grid-cols-3">
            <VotingSamples />
          </div>
        </section>
        <section id="preview-opinions" className="min-w-0 scroll-mt-3">
          <h2 className="mb-3 font-app text-[21px]/[1.5] font-[720] text-ui-strong">
            의견
          </h2>
          <div className="grid grid-cols-1 items-stretch gap-3 min-[721px]:grid-cols-2">
            <OpinionSamples />
          </div>
        </section>
      </div>
    </main>
  )
}

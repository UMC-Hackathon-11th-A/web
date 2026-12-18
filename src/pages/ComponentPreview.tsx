import { useState, type ReactNode } from 'react'
import { Button } from '../shared/components/Button'
import { Checkbox } from '../shared/components/Checkbox'
import { Chip } from '../shared/components/Chip'
import { CommentInput } from '../shared/components/CommentInput'
import { CommentItem } from '../shared/components/CommentItem'
import { MenuRow } from '../shared/components/MenuRow'
import { ReplyToggle } from '../shared/components/ReplyToggle'
import { ResultBar } from '../shared/components/ResultBar'
import { SearchBox } from '../shared/components/SearchBox'
import { SectionHeader } from '../shared/components/SectionHeader'
import { ShortformAction } from '../shared/components/ShortformAction'
import { SideMark } from '../shared/components/SideMark'
import { Sort } from '../shared/components/Sort'
import { StatusBar } from '../shared/components/StatusBar'
import { TextArea } from '../shared/components/TextArea'
import { TextField } from '../shared/components/TextField'
import { TitleBadge } from '../shared/components/TitleBadge'
import { TopBar } from '../shared/components/TopBar'
import { TopNav, type TopNavTab } from '../shared/components/TopNav'
import { VoteOption } from '../shared/components/VoteOption'
import { VotePanel } from '../shared/components/VotePanel'
import { VsVote } from '../shared/components/VsVote'
import './ComponentPreview.css'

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
    <section className="preview-sample">
      <h3>{name}</h3>
      <div className="preview-sample-content">{children}</div>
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
        <div className="preview-frame">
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
        {searchResult && <p role="status">검색어 {searchResult}</p>}
        <div className="preview-frame">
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
        <div className="preview-inline">
          <Sort options={SORT_OPTIONS} value={sort} onChange={setSort} />
          <Sort
            options={SORT_OPTIONS}
            value={sort}
            onChange={setSort}
            variant="select"
            label="정렬 선택"
          />
        </div>
        <div className="preview-frame">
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
        <div className="preview-inline">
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
        <div className="preview-inline">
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
        <div className="preview-inline">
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
        {sentComment && <p role="status">등록한 의견 · {sentComment}</p>}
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
    <main className="component-preview">
      <header className="preview-header">
        <p>도파민 재판소</p>
        <h1>공용 컴포넌트</h1>
        <nav aria-label="컴포넌트 모음">
          <a href="#preview-base">기본 · 입력</a>
          <a href="#preview-navigation">탐색</a>
          <a href="#preview-votes">투표</a>
          <a href="#preview-opinions">의견</a>
          <a href="/components/frame">반응형 앱 프레임</a>
        </nav>
      </header>
      <div className="preview-groups">
        <section id="preview-base">
          <h2>기본 · 입력</h2>
          <div className="preview-grid">
            <InputSamples />
          </div>
        </section>
        <section id="preview-navigation">
          <h2>탐색</h2>
          <div className="preview-grid">
            <NavigationSamples />
          </div>
        </section>
        <section id="preview-votes">
          <h2>투표</h2>
          <div className="preview-grid">
            <VotingSamples />
          </div>
        </section>
        <section id="preview-opinions">
          <h2>의견</h2>
          <div className="preview-grid">
            <OpinionSamples />
          </div>
        </section>
      </div>
    </main>
  )
}

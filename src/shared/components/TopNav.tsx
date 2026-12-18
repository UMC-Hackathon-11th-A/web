import './TopNav.css'

export type TopNavTab = 'home' | 'categories' | 'shorts' | 'my'

const tabs: { id: TopNavTab; label: string }[] = [
  { id: 'home', label: '홈' },
  { id: 'categories', label: '카테고리' },
  { id: 'shorts', label: '숏폼' },
  { id: 'my', label: '마이' },
]

interface TopNavProps {
  /** 검색처럼 어느 탭에도 속하지 않는 화면은 비워 둔다. */
  active?: TopNavTab
  onChange: (tab: TopNavTab) => void
}

export function TopNav({ active, onChange }: TopNavProps) {
  return (
    <nav className="ui-top-nav" aria-label="주요 메뉴">
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-current={active === id ? 'page' : undefined}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </nav>
  )
}

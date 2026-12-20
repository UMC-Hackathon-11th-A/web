import { cn } from '../utils/cn'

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
    <nav
      className="grid grid-cols-4 border-b border-ui-border bg-white px-5"
      aria-label="주요 메뉴"
    >
      {tabs.map(({ id, label }) => {
        const isActive = active === id
        return (
          <button
            key={id}
            className={cn(
              'relative h-[39px] min-w-0 cursor-pointer border-0 bg-transparent px-1 py-0 text-ui-subtle inherit-font text-[14px]/[22px] font-bold',
              isActive &&
                'text-ui-strong after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:bg-ui-primary',
            )}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onChange(id)}
          >
            {label}
          </button>
        )
      })}
    </nav>
  )
}

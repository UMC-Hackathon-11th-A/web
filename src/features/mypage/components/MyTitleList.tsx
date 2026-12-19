import check from '../../../assets/ui/0a6f08ac1a8e737e.svg'
import trophy from '../../../assets/ui/885cef9f86f01142.svg'
import lock from '../../../assets/ui/d31142312afd45f0.svg'
import { StatusMessage } from '../../../shared/components/StatusMessage'
import { cn } from '../../../shared/utils/cn'
import type { MyTitle, MyTitles } from '../types/mypage'

interface MyTitleListProps {
  data: MyTitles
  onSelect: (title: MyTitle) => void
}

export function MyTitleList({ data, onSelect }: MyTitleListProps) {
  const earned = data.titles.filter((title) => title.earned)
  const featured = earned.find((title) => title.titleId === data.featuredTitleId)

  return (
    <>
      {featured && (
        <section className="mt-4 flex shrink-0 items-center gap-3.5 rounded-[16px] bg-ui-primary-pale p-4 min-[1024px]:[@media(max-height:730px)]:mt-0" aria-label="대표 칭호" aria-live="polite" aria-atomic="true">
          <img className="block shrink-0" src={trophy} alt="" />
          <div className="min-w-0">
            <p className="m-0 text-[12px]/[18px] font-bold text-ui-subtle">대표 칭호</p>
            <h2 className="m-0 text-[20px]/[30px] font-bold text-ui-strong">{featured.name}</h2>
            <p className="m-0 text-[12px]/[18px] font-bold text-ui-muted">{featured.conditionText}</p>
          </div>
        </section>
      )}
      <h2 className="m-0 mt-6 mb-3 shrink-0 text-[14px]/[22px] font-bold text-ui-strong min-[1024px]:[@media(max-height:730px)]:mt-3 min-[1024px]:[@media(max-height:730px)]:mb-2">
        획득 {earned.length} / {data.titles.length}
      </h2>
      {earned.length === 0 && <StatusMessage>아직 획득한 칭호가 없어요.</StatusMessage>}
      <ul
        aria-label="칭호 목록"
        tabIndex={0}
        className="m-0 min-h-0 flex-1 list-none overflow-y-auto overscroll-contain p-0 pr-2 [scrollbar-gutter:stable] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ui-primary"
      >
        {data.titles.map((title) => {
          const selected = title.titleId === featured?.titleId
          return (
            <li key={title.titleId} className="border-b border-ui-soft py-1">
              <button
                type="button"
                className={cn(
                  'box-border flex min-h-16 w-full items-center gap-3 rounded-[12px] border-0 bg-transparent py-2 pr-3 pl-0 text-left inherit-font',
                  'focus-visible:outline-2 focus-visible:outline-ui-primary disabled:opacity-40',
                  'motion-safe:transition-[background-color,scale] motion-safe:duration-150',
                  title.earned && !selected && 'cursor-pointer hover:bg-ui-primary-pale active:bg-ui-primary-tint motion-safe:active:scale-[0.98]',
                )}
                aria-pressed={selected}
                disabled={!title.earned}
                onClick={() => { if (!selected) onSelect(title) }}
              >
                <span className="grid size-11 shrink-0 place-items-center">
                  <img className="block" src={title.earned ? trophy : lock} alt={title.earned ? '' : '미획득'} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px]/[24px] font-bold text-ui-strong">{title.name}</span>
                  <span className="mt-1 block text-[12px]/[18px] text-ui-subtle">{title.conditionText}</span>
                </span>
                {selected && <img className="block shrink-0" src={check} alt="대표 칭호" />}
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

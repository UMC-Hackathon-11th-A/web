import check from '../../../assets/ui/0a6f08ac1a8e737e.svg'
import trophy from '../../../assets/ui/885cef9f86f01142.svg'
import lock from '../../../assets/ui/d31142312afd45f0.svg'
import { StatusMessage } from '../../../shared/components/StatusMessage'
import { Spinner } from '../../../shared/components/Spinner'
import { cn } from '../../../shared/utils/cn'
import type { MyTitles } from '../types/mypage'

interface MyTitleListProps {
  data: MyTitles
  savingId?: number
  onSelect: (titleId: number) => void
}

export function MyTitleList({ data, savingId, onSelect }: MyTitleListProps) {
  const earned = data.titles.filter((title) => title.earned)
  const featured = earned.find((title) => title.titleId === data.featuredTitleId)

  return (
    <>
      {featured && (
        <section className="mt-4 flex items-center gap-3.5 rounded-[16px] bg-ui-primary-pale p-4" aria-label="대표 칭호">
          <img className="block shrink-0" src={trophy} alt="" />
          <div className="min-w-0">
            <p className="m-0 text-[12px]/[18px] font-bold text-ui-subtle">대표 칭호</p>
            <h2 className="m-0 text-[20px]/[30px] font-bold text-ui-strong">{featured.name}</h2>
            <p className="m-0 text-[12px]/[18px] font-bold text-ui-muted">{featured.conditionText}</p>
          </div>
        </section>
      )}
      <h2 className="m-0 mt-6 mb-3 text-[14px]/[22px] font-bold text-ui-strong">
        획득 {earned.length} / {data.titles.length}
      </h2>
      {earned.length === 0 && <StatusMessage>아직 획득한 칭호가 없어요.</StatusMessage>}
      <ul className="m-0 list-none p-0">
        {data.titles.map((title) => (
          <li
            key={title.titleId}
            className={cn('flex min-h-18 items-center gap-3 border-b border-ui-soft py-3', !title.earned && 'opacity-40')}
          >
            <div className="grid size-11 shrink-0 place-items-center">
              <img className="block" src={title.earned ? trophy : lock} alt={title.earned ? '획득' : '미획득'} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="m-0 text-[16px]/[24px] font-bold text-ui-strong">{title.name}</p>
              <p className="m-0 mt-1 text-[12px]/[18px] text-ui-subtle">{title.conditionText}</p>
            </div>
            {title.titleId === featured?.titleId && <img className="block shrink-0" src={check} alt="대표 칭호" />}
            {title.earned && title.titleId !== featured?.titleId && (
              <button
                type="button"
                className="min-h-10 shrink-0 cursor-pointer rounded-[10px] border-0 bg-ui-primary-pale px-3 text-[13px] font-semibold text-ui-primary-dark hover:bg-ui-primary-tint disabled:cursor-wait"
                aria-label={title.name + ' 대표 칭호로 설정'}
                disabled={savingId !== undefined}
                onClick={() => onSelect(title.titleId)}
              >
                {savingId === title.titleId ? <Spinner label="대표 칭호 설정 중">대표로 설정</Spinner> : '대표로 설정'}
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

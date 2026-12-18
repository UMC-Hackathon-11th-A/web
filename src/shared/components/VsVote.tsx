import { cn } from '../utils/cn'

interface VsChoice {
  label: string
  percent?: number
}

interface VsVoteProps {
  options: readonly [VsChoice, VsChoice]
  onVote?: (index: 0 | 1) => void
  showResult?: boolean
  selectedIndex?: 0 | 1
  disabled?: boolean
  className?: string
}

const SELECTED_CLASS = ['bg-ui-blue text-white', 'bg-ui-danger text-white']

export function VsVote({
  options,
  onVote,
  showResult = false,
  selectedIndex,
  disabled,
  className,
}: VsVoteProps) {
  const indexes = [0, 1] as const
  const rawRatio = options[0].percent ?? 50
  const ratio =
    showResult && Number.isFinite(rawRatio)
      ? Math.min(75, Math.max(25, rawRatio))
      : 50

  return (
    <div
      className={cn(
        'relative grid min-h-[104px] overflow-hidden rounded-[10px]',
        className,
      )}
      role="group"
      aria-label={showResult ? '숏폼 투표 결과' : '숏폼 투표'}
      style={{
        gridTemplateColumns:
          'minmax(0, ' + ratio + '%) minmax(0, ' + (100 - ratio) + '%)',
      }}
    >
      {indexes.map((index) => {
        const option = options[index]
        const choiceClass = cn(
          'grid min-w-0 content-center justify-items-center gap-[3px] border-0 bg-ui-soft px-[18px] py-3 text-center text-ui-strong inherit-font text-[14px] wrap-anywhere',
          index === 1 && 'border-l border-ui-outline',
          showResult && selectedIndex === index && SELECTED_CLASS[index],
        )
        const content = (
          <>
            {showResult && (
              <strong className="text-[24px] leading-[1.2]">
                {Math.round(option.percent ?? 0)}%
              </strong>
            )}
            <span>{option.label}</span>
            {showResult && selectedIndex === index && (
              <small className="text-[10px]">내 선택</small>
            )}
          </>
        )
        return showResult ? (
          <div key={index} className={choiceClass}>
            {content}
          </div>
        ) : (
          <button
            key={index}
            className={cn(
              choiceClass,
              'cursor-pointer disabled:cursor-default disabled:opacity-70',
            )}
            type="button"
            disabled={disabled || !onVote}
            onClick={() => onVote?.(index)}
          >
            {content}
          </button>
        )
      })}
      <span
        className="pointer-events-none absolute top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ui-strong text-[11px] font-bold text-white"
        style={{ left: ratio + '%' }}
        aria-hidden="true"
      >
        VS
      </span>
    </div>
  )
}

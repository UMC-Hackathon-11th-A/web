import { cn } from '../utils/cn'

interface VsChoice {
  label: string
  percent?: number
  voteCount?: number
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
const MIN_SIDE_PERCENT = 25
const percentFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 })

function readRatio([left, right]: readonly [VsChoice, VsChoice]) {
  const firstCount = left.voteCount
  const secondCount = right.voteCount
  if (
    firstCount !== undefined && secondCount !== undefined &&
    Number.isFinite(firstCount) && Number.isFinite(secondCount) &&
    firstCount >= 0 && secondCount >= 0 && firstCount + secondCount > 0
  ) {
    return firstCount / (firstCount + secondCount) * 100
  }
  if (left.percent !== undefined && Number.isFinite(left.percent)) {
    return Math.min(100, Math.max(0, left.percent))
  }
  if (right.percent !== undefined && Number.isFinite(right.percent)) {
    return 100 - Math.min(100, Math.max(0, right.percent))
  }
  return 50
}

function formatPercent(percent: number) {
  if (percent > 0 && percent < 0.1) return '<0.1%'
  if (percent > 99.9 && percent < 100) return '>99.9%'
  return percentFormat.format(percent) + '%'
}

export function VsVote({
  options,
  onVote,
  showResult = false,
  selectedIndex,
  disabled,
  className,
}: VsVoteProps) {
  const indexes = [0, 1] as const
  const firstPercent = showResult ? readRatio(options) : 50
  const percentages = [firstPercent, 100 - firstPercent]
  const soloIndex = firstPercent === 100 ? 0 : firstPercent === 0 ? 1 : undefined
  const ratio = Math.min(100 - MIN_SIDE_PERCENT, Math.max(MIN_SIDE_PERCENT, firstPercent))

  return (
    <div
      className={cn(
        'relative grid min-h-[104px] overflow-hidden rounded-[10px]',
        className,
      )}
      role="group"
      aria-label={showResult ? '숏폼 투표 결과' : '숏폼 투표'}
      style={{
        gridTemplateColumns: soloIndex === undefined
          ? 'minmax(0, ' + ratio + '%) minmax(0, ' + (100 - ratio) + '%)'
          : 'minmax(0, 1fr)',
      }}
    >
      {indexes.map((index) => {
        if (soloIndex !== undefined && index !== soloIndex) return null
        const option = options[index]
        const choiceClass = cn(
          'grid min-w-0 content-center justify-items-center gap-[3px] border-0 bg-ui-soft px-1 py-3 text-center text-ui-strong inherit-font text-[14px] wrap-anywhere min-[600px]:px-4',
          soloIndex === undefined && (index === 0 ? 'pr-4' : 'pl-4'),
          index === 1 && soloIndex === undefined && 'border-l border-ui-outline',
          showResult && (selectedIndex === index || soloIndex === index) && SELECTED_CLASS[index],
        )
        const content = (
          <>
            {showResult && (
              <strong className="text-[clamp(14px,4.5vw,24px)] leading-[1.2] tabular-nums">
                {formatPercent(percentages[index])}
              </strong>
            )}
            <span className={showResult ? 'line-clamp-3' : undefined} title={option.label}>
              {option.label}
            </span>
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
      {soloIndex === undefined && (
        <span
          className="pointer-events-none absolute top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ui-strong text-[11px] font-bold text-white"
          style={{ left: ratio + '%' }}
          aria-hidden="true"
        >
          VS
        </span>
      )}
    </div>
  )
}

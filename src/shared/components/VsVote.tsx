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
  const soloIndex = firstPercent === 100 ? 0 : firstPercent === 0 ? 1 : undefined
  const ratio = Math.min(100 - MIN_SIDE_PERCENT, Math.max(MIN_SIDE_PERCENT, firstPercent))
  const firstLabelPercent = soloIndex === undefined ? Math.max(1, Math.min(99, Math.round(firstPercent))) : firstPercent
  const labelPercentages = [firstLabelPercent, 100 - firstLabelPercent]

  return (
    <div
      className={cn(
        'relative grid min-h-[112px] gap-0.5 overflow-hidden rounded-[12px] bg-white',
        className,
      )}
      role="group"
      aria-label={showResult ? '숏폼 투표 결과' : '숏폼 투표'}
      style={{
        gridTemplateColumns: soloIndex === undefined
          ? `minmax(0, ${ratio}fr) minmax(0, ${100 - ratio}fr)`
          : 'minmax(0, 1fr)',
      }}
    >
      {indexes.map((index) => {
        if (soloIndex !== undefined && index !== soloIndex) return null
        const option = options[index]
        const choiceClass = cn(
          'grid min-w-0 content-center justify-items-center gap-1 border-0 bg-ui-soft px-5 py-3 text-center text-ui-strong inherit-font text-[14px]/[22px] font-bold tracking-normal wrap-anywhere',
          showResult && (selectedIndex === index || soloIndex === index) && SELECTED_CLASS[index],
        )
        const content = (
          <>
            {showResult && (
              <strong className="text-[24px]/[34px] tracking-[-0.12px] text-nowrap tabular-nums">
                {labelPercentages[index]}%
              </strong>
            )}
            <span className={showResult ? 'line-clamp-3' : undefined} title={option.label}>
              {option.label}
            </span>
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
            className="pointer-events-none absolute top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ui-text text-[12px]/[18px] font-medium tracking-normal text-white"
            style={{ left: `calc((100% - 2px) * ${ratio / 100} + 1px)` }}
          aria-hidden="true"
        >
          VS
        </span>
      )}
    </div>
  )
}

import './VsVote.css'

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
}

export function VsVote({
  options,
  onVote,
  showResult = false,
  selectedIndex,
  disabled,
}: VsVoteProps) {
  const indexes = [0, 1] as const
  const rawRatio = options[0].percent ?? 50
  const ratio =
    showResult && Number.isFinite(rawRatio)
      ? Math.min(75, Math.max(25, rawRatio))
      : 50

  return (
    <div
      className="ui-vs-vote"
      role="group"
      aria-label={showResult ? '숏폼 투표 결과' : '숏폼 투표'}
      style={{
        gridTemplateColumns:
          'minmax(0, ' + ratio + '%) minmax(0, ' + (100 - ratio) + '%)',
      }}
    >
      {indexes.map((index) => {
        const option = options[index]
        const content = (
          <>
            {showResult && <strong>{Math.round(option.percent ?? 0)}%</strong>}
            <span>{option.label}</span>
            {showResult && selectedIndex === index && <small>내 선택</small>}
          </>
        )
        return showResult ? (
          <div
            key={index}
            className="ui-vs-vote-choice"
            data-side={index}
            data-selected={selectedIndex === index}
          >
            {content}
          </div>
        ) : (
          <button
            key={index}
            className="ui-vs-vote-choice"
            type="button"
            data-side={index}
            disabled={disabled || !onVote}
            onClick={() => onVote?.(index)}
          >
            {content}
          </button>
        )
      })}
      <span
        className="ui-vs-vote-badge"
        style={{ left: ratio + '%' }}
        aria-hidden="true"
      >
        VS
      </span>
    </div>
  )
}

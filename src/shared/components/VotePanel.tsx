import './VotePanel.css'

import { Button } from './Button'
import { ResultBar } from './ResultBar'
import { VoteOption } from './VoteOption'

interface VoteChoice {
  id: string | number
  label: string
  percent?: number
  count?: number
}

interface VotePanelProps {
  options: readonly VoteChoice[]
  selectedId?: VoteChoice['id']
  onSelect?: (id: VoteChoice['id']) => void
  onVote?: (id: VoteChoice['id']) => void
  showResult?: boolean
  totalVotes?: number
  disabled?: boolean
}

export function VotePanel({
  options,
  selectedId,
  onSelect,
  onVote,
  showResult = false,
  totalVotes,
  disabled,
}: VotePanelProps) {
  const selected = options.find((option) => option.id === selectedId)
  return (
    <section
      className="ui-vote-panel"
      aria-label={showResult ? '투표 결과' : '투표 선택지'}
    >
      <div className="ui-vote-panel-options">
        {options.map((option) =>
          showResult ? (
            <ResultBar
              key={option.id}
              label={option.label}
              percent={option.percent ?? 0}
              count={option.count}
              mine={selectedId === option.id}
            />
          ) : (
            <VoteOption
              key={option.id}
              selected={selectedId === option.id}
              disabled={disabled || !onSelect}
              onClick={() => onSelect?.(option.id)}
            >
              {option.label}
            </VoteOption>
          ),
        )}
      </div>
      {showResult && totalVotes !== undefined && (
        <p className="ui-vote-panel-count">총 {totalVotes}명 참여</p>
      )}
      {!showResult && onVote && (
        <Button
          disabled={disabled || !selected}
          onClick={() => selected && onVote(selected.id)}
        >
          투표하기
        </Button>
      )}
    </section>
  )
}

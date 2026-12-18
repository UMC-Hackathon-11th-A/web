import './ResultBar.css'

interface ResultBarProps {
  label: string
  percent: number
  mine?: boolean
  count?: number
}

export function ResultBar({
  label,
  percent,
  mine = false,
  count,
}: ResultBarProps) {
  const value = Number.isFinite(percent)
    ? Math.min(100, Math.max(0, percent))
    : 0

  return (
    <div className="ui-result-bar" data-mine={mine}>
      <div
        className="ui-result-bar-fill"
        aria-hidden="true"
        style={{ width: value + '%' }}
      />
      <span className="ui-result-bar-label">
        {label}
        {mine && <span className="ui-result-bar-mine">내 선택</span>}
      </span>
      <span className="ui-result-bar-number">
        {Math.round(value)}%{count !== undefined && <small>{count}표</small>}
      </span>
    </div>
  )
}

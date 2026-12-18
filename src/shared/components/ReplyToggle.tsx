import './ReplyToggle.css'

export function ReplyToggle({
  count,
  expanded,
  controls,
  onToggle,
}: {
  count: number
  expanded: boolean
  controls: string
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      className="ui-reply-toggle"
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onToggle}
    >
      {expanded ? '답글 접기' : '답글 ' + count + '개 보기'}
    </button>
  )
}

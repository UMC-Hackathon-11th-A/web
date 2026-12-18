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
      className="inline-flex items-center gap-2 border-0 bg-transparent px-0 py-2 text-[12px] font-bold text-ui-muted before:h-px before:w-5 before:bg-ui-outline"
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onToggle}
    >
      {expanded ? '답글 접기' : '답글 ' + count + '개 보기'}
    </button>
  )
}

import './SideMark.css'

export function SideMark({
  letter,
  mine = false,
}: {
  letter: string
  mine?: boolean
}) {
  return (
    <span className="ui-side-mark" data-mine={mine}>
      {letter}
    </span>
  )
}

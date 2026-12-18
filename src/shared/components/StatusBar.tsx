import './StatusBar.css'

export function StatusBar({ time = '9:41' }: { time?: string }) {
  return (
    <div className="ui-status-bar" aria-hidden="true">
      <span>{time}</span>
      <span className="ui-status-pill" />
    </div>
  )
}

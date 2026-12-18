import './TitleBadge.css'

import trophy from '../../assets/ui/75370c975e3efbf1.svg'

export function TitleBadge({ children }: { children: string }) {
  return (
    <span className="ui-title-badge">
      <img className="ui-icon" src={trophy} alt="" />
      {children}
    </span>
  )
}

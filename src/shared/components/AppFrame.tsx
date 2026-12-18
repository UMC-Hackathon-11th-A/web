import './AppFrame.css'

import type { ReactNode } from 'react'

interface AppFrameProps {
  children: ReactNode
  header?: ReactNode
  navigation?: ReactNode
  mobileStatusBar?: ReactNode
}

export function AppFrame({
  children,
  header,
  navigation,
  mobileStatusBar,
}: AppFrameProps) {
  return (
    <div className="ui-app-frame">
      {mobileStatusBar && (
        <div className="ui-app-frame-status">{mobileStatusBar}</div>
      )}
      {header}
      {navigation}
      <main className="ui-app-frame-body">{children}</main>
    </div>
  )
}

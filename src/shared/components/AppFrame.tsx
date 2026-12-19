import type { ReactNode } from 'react'
import { cn } from '../utils/cn'

interface AppFrameProps {
  children: ReactNode
  className?: string
  header?: ReactNode
  navigation?: ReactNode
  mobileStatusBar?: ReactNode
  /** 본문 영역(main)에 더할 클래스. 숏폼처럼 좌우 여백 없이 꽉 채우는 화면에서 쓴다. */
  bodyClassName?: string
}

export function AppFrame({
  children,
  className,
  header,
  navigation,
  mobileStatusBar,
  bodyClassName,
}: AppFrameProps) {
  return (
    <div className={cn(
      'box-border flex min-h-svh min-w-0 flex-1 flex-col bg-white font-app text-[15px]/[1.5] tracking-[0] text-ui-text scheme-light',
      className,
    )}>
      {mobileStatusBar && (
        <div className="min-[600px]:hidden">{mobileStatusBar}</div>
      )}
      {header}
      {navigation}
      <main
        className={cn(
          'mx-auto box-border w-full max-w-[600px] flex-1 px-5',
          bodyClassName,
        )}
      >
        {children}
      </main>
    </div>
  )
}

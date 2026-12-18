import { Button } from './Button'

/** 화면 공통 상태 문구 (불러오는 중, 로그인 필요, 빈 목록 등) */
export function StatusMessage({ children }: { children: string }) {
  return (
    <p role="status" className="m-0 mt-6 text-[14px] text-ui-muted">
      {children}
    </p>
  )
}

/** 불러오기 실패 문구와 다시 시도 버튼 */
export function RetryMessage({
  children,
  onRetry,
}: {
  children: string
  onRetry: () => void
}) {
  return (
    <div className="grid justify-items-start gap-2">
      <StatusMessage>{children}</StatusMessage>
      <Button variant="secondary" size="medium" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  )
}

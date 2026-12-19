import type { ComponentPropsWithoutRef } from 'react'
import { Spinner } from '../../../shared/components/Spinner'

/** 입력칸 오른쪽의 "중복확인" 버튼 (Figma Text field Trailing=Button) */
export function AvailabilityButton(
  { checking, ...props }: Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'children'> & { checking: boolean },
) {
  return (
    <button
      {...props}
      type="button"
      className="flex-none cursor-pointer rounded-[8px] border-0 bg-ui-soft px-2.5 py-1.5 text-[13px]/[20px] font-bold text-ui-text inherit-font disabled:cursor-default disabled:text-ui-disabled"
    >
      {checking ? <Spinner label="중복 확인 중">중복확인</Spinner> : '중복확인'}
    </button>
  )
}

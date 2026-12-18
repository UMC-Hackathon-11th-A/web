import { twMerge } from 'tailwind-merge'

/** 기본 클래스 뒤에 넘겨받은 className을 합친다. 같은 속성이 겹치면 뒤에 온 값이 이긴다. */
export function cn(...classes: (string | false | null | undefined)[]) {
  return twMerge(classes)
}

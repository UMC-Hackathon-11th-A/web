import chevronRight from '../../../assets/ui/2348f6997237141d.svg'
import { AppLink } from '../../../shared/components/AppLink'
import type { Category } from '../types/trial'
import { CategoryIcon } from './CategoryIcon'

const countFormat = new Intl.NumberFormat('ko-KR')

/** 카테고리 목록 한 줄 (Figma Category row). 아이콘·이름·설명(글 수)·화살표. */
export function CategoryRow({ category }: { category: Category }) {
  const count = category.activeTrialCount
  const summary = [
    category.description,
    typeof count === 'number' && Number.isSafeInteger(count) && count >= 0
      ? '글 ' + countFormat.format(count)
      : undefined,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <AppLink
      className="group flex items-center gap-3 border-b border-ui-soft py-3 text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-primary min-[1024px]:py-[30px]"
      href={'/categories/' + category.categoryId}
    >
      <CategoryIcon name={category.name} />
      <span className="flex min-w-0 flex-[1_0_0] flex-col gap-1">
        <strong className="truncate text-[16px] leading-[24px] font-bold text-ui-strong group-hover:text-ui-primary-dark">
          {category.name}
        </strong>
        <span className="truncate text-[12px] leading-[18px] font-medium text-ui-subtle">
          {summary}
        </span>
      </span>
      <img className="block flex-none" src={chevronRight} alt="" />
    </AppLink>
  )
}

import './CategoryRow.css'

import chevronRight from '../../../assets/ui/2348f6997237141d.svg'
import type { Category } from '../types'
import { CategoryIcon } from './CategoryIcon'

const countFormat = new Intl.NumberFormat('ko-KR')

/** 카테고리 목록 한 줄 (Figma Category row). 아이콘·이름·설명(글 수)·화살표. */
export function CategoryRow({ category }: { category: Category }) {
  const summary = [
    category.description,
    '글 ' + countFormat.format(category.activeTrialCount),
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <a className="category-row" href={'/categories/' + category.categoryId}>
      <CategoryIcon name={category.name} />
      <span className="category-row-text">
        <strong>{category.name}</strong>
        <span>{summary}</span>
      </span>
      <img className="ui-icon" src={chevronRight} alt="" />
    </a>
  )
}

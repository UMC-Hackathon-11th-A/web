import { useId, useState } from 'react'
import checkIcon from '../../../assets/ui/64541da7365f4f11.svg'
import dropdownIcon from '../../../assets/ui/b107b73bc7d390a7.svg'
import { BottomSheet } from '../../../shared/components/BottomSheet'
import { cn } from '../../../shared/utils/cn'
import type { Category } from '../types/trial'
import { CategoryIcon } from './CategoryIcon'

interface CategorySelectProps {
  categories: Category[]
  value: number | null
  /** 카테고리 목록을 아직 못 불러온 경우 안내할 문구 */
  unavailableMessage?: string
  onChange: (categoryId: number) => void
}

/** 카테고리 선택 입력과 선택 시트 (Figma P-112 카테고리 시트) */
export function CategorySelect({
  categories,
  value,
  unavailableMessage,
  onChange,
}: CategorySelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const labelId = useId()
  const selected = categories.find((category) => category.categoryId === value)

  function handleSelect(categoryId: number) {
    onChange(categoryId)
    setIsOpen(false)
  }

  return (
    <div className="grid gap-2">
      <span id={labelId} className="text-[14px]/[22px] font-bold text-ui-text">
        카테고리
      </span>
      <button
        type="button"
        className="flex h-12 w-full cursor-pointer items-center gap-2 rounded-[12px] border border-ui-soft bg-ui-field px-4 text-left"
        aria-labelledby={labelId}
        aria-haspopup="dialog"
        disabled={categories.length === 0}
        onClick={() => setIsOpen(true)}
      >
        <span
          className={cn(
            'flex-1 text-[16px]/[24px]',
            selected ? 'text-ui-text' : 'text-ui-subtle',
          )}
        >
          {selected?.name || unavailableMessage || '카테고리를 선택해 주세요'}
        </span>
        <img className="block flex-none" src={dropdownIcon} alt="" />
      </button>
      <BottomSheet
        open={isOpen}
        title="카테고리"
        onClose={() => setIsOpen(false)}
      >
        <ul className="m-0 list-none p-0">
          {categories.map((category) => (
            <li
              key={category.categoryId}
              className="border-b border-ui-soft last:border-b-0"
            >
              <button
                type="button"
                className="flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-0 py-3 text-left"
                aria-pressed={category.categoryId === value}
                onClick={() => handleSelect(category.categoryId)}
              >
                <CategoryIcon name={category.name} />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <strong className="truncate text-[16px]/[24px] font-bold text-ui-strong">
                    {category.name}
                  </strong>
                  <span className="truncate text-[12px]/[18px] font-medium text-ui-subtle">
                    {category.description}
                  </span>
                </span>
                {category.categoryId === value && (
                  <img className="block flex-none" src={checkIcon} alt="선택됨" />
                )}
              </button>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </div>
  )
}

import dropdown from '../../assets/ui/3f0e1c57b8ded5ab.svg'
import { cn } from '../utils/cn'

interface SortProps<T extends string> {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  variant?: 'inline' | 'select'
  /** small: 목록 머리말용 12px 굵은 글자, 선택된 쪽만 진한 초록 (Figma List header) */
  size?: 'medium' | 'small'
  label?: string
}

const INLINE_SIZE_CLASS = {
  medium: {
    group: 'gap-2',
    button:
      'py-1.5 text-[14px] text-ui-muted aria-pressed:font-bold aria-pressed:text-ui-strong',
    next: 'ml-[3px]',
  },
  small: {
    group: 'gap-3',
    button:
      'py-2 text-[12px] leading-[18px] font-bold text-ui-subtle aria-pressed:text-ui-primary-dark',
    next: '',
  },
}

export function Sort<T extends string>({
  options,
  value,
  onChange,
  variant = 'inline',
  size = 'medium',
  label = '정렬',
}: SortProps<T>) {
  if (variant === 'select') {
    return (
      <div className="relative inline-flex items-center text-ui-text">
        <select
          className="cursor-pointer appearance-none border-0 bg-transparent py-1.5 pr-6 pl-0 text-inherit inherit-font text-[14px]"
          aria-label={label}
          value={value}
          onChange={(event) => {
            const selected = options.find(
              (option) => option.value === event.currentTarget.value,
            )
            if (selected) onChange(selected.value)
          }}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <img
          className="pointer-events-none absolute right-0 block flex-none"
          src={dropdown}
          alt=""
        />
      </div>
    )
  }

  const sizeClass = INLINE_SIZE_CLASS[size]

  return (
    <div
      className={cn('flex items-center', sizeClass.group)}
      role="group"
      aria-label={label}
    >
      {options.map((option, index) => (
        <button
          key={option.value}
          className={cn(
            'cursor-pointer border-0 bg-transparent px-0 inherit-font',
            sizeClass.button,
            index > 0 && sizeClass.next,
          )}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

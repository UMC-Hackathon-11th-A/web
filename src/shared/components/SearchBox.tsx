import { type FormEvent } from 'react'
import searchIcon from '../../assets/ui/c668bc1fd139a67a.svg'
import clearIcon from '../../assets/ui/6c12b6daf38387a3.svg'
import { cn } from '../utils/cn'

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
  onSearch: (value: string) => void
  placeholder?: string
  disabled?: boolean
  autoFocus?: boolean
  /** 입력할 수 있는 최대 글자 수. 서버 검색어 제한과 맞출 때 쓴다. */
  maxLength?: number
  /** topBar: 상단 바 안의 검색 입력 (Figma Top bar - Search box). 테두리 없이 16px 글자, 20px 아이콘 */
  variant?: 'default' | 'topBar'
}

const VARIANT_CLASS = {
  default: {
    form: 'min-h-10 gap-1.5 rounded-[8px] border border-ui-border px-2.5 text-ui-text focus-within:border-ui-primary',
    input: '',
    button: 'min-h-7 min-w-6',
    icon: '',
  },
  topBar: {
    form: 'box-border min-h-10 gap-2 rounded-[12px] px-3.5 text-[16px] leading-[24px] text-ui-strong',
    input: 'text-[16px] leading-[24px] font-normal',
    button: 'min-h-5 min-w-5',
    icon: 'h-5 w-5',
  },
}

export function SearchBox({
  value,
  onChange,
  onSearch,
  placeholder = '재판을 검색해 보세요',
  disabled,
  autoFocus,
  maxLength,
  variant = 'default',
}: SearchBoxProps) {
  const variantClass = VARIANT_CLASS[variant]
  const buttonClass = cn(
    'grid cursor-pointer place-items-center border-0 bg-transparent p-0',
    variantClass.button,
  )
  const iconClass = cn('block flex-none', variantClass.icon)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(value.trim())
  }

  return (
    <form
      className={cn(
        'flex min-w-0 items-center bg-ui-field py-0',
        variantClass.form,
      )}
      role="search"
      onSubmit={handleSubmit}
    >
      <button
        className={buttonClass}
        type="submit"
        aria-label="검색 실행"
        disabled={disabled}
      >
        <img className={iconClass} src={searchIcon} alt="" />
      </button>
      <input
        className={cn(
          'min-w-0 flex-1 border-0 bg-transparent text-inherit inherit-font outline-none placeholder:text-ui-subtle [&::-webkit-search-cancel-button]:appearance-none',
          variantClass.input,
        )}
        type="search"
        aria-label="검색어"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        maxLength={maxLength}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
      {value && (
        <button
          className={buttonClass}
          type="button"
          aria-label="검색어 지우기"
          disabled={disabled}
          onClick={() => onChange('')}
        >
          <img className={iconClass} src={clearIcon} alt="" />
        </button>
      )}
    </form>
  )
}

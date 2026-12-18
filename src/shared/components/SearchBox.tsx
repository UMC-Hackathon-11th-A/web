import './SearchBox.css'

import { type FormEvent } from 'react'
import searchIcon from '../../assets/ui/c668bc1fd139a67a.svg'
import clearIcon from '../../assets/ui/6c12b6daf38387a3.svg'

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
  onSearch: (value: string) => void
  placeholder?: string
  disabled?: boolean
  autoFocus?: boolean
}

export function SearchBox({
  value,
  onChange,
  onSearch,
  placeholder = '재판을 검색해 보세요',
  disabled,
  autoFocus,
}: SearchBoxProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(value.trim())
  }

  return (
    <form className="ui-search-box" role="search" onSubmit={handleSubmit}>
      <button type="submit" aria-label="검색 실행" disabled={disabled}>
        <img className="ui-icon" src={searchIcon} alt="" />
      </button>
      <input
        type="search"
        aria-label="검색어"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
      {value && (
        <button
          type="button"
          aria-label="검색어 지우기"
          disabled={disabled}
          onClick={() => onChange('')}
        >
          <img className="ui-icon" src={clearIcon} alt="" />
        </button>
      )}
    </form>
  )
}

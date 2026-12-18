import './TrialSearchField.css'

import { useState } from 'react'
import { SearchBox } from '../../../shared/components/SearchBox'

/** 검색 화면 상단 바의 검색 입력. 검색하면 검색어를 주소에 담아 결과 화면으로 이동한다. */
export function TrialSearchField({ initialKeyword }: { initialKeyword: string }) {
  const [value, setValue] = useState(initialKeyword)

  function handleSearch(keyword: string) {
    if (!keyword) return
    const query = new URLSearchParams({ keyword })
    window.location.assign('/search?' + query.toString())
  }

  return (
    <div className="trial-search-field">
      <SearchBox
        value={value}
        onChange={setValue}
        onSearch={handleSearch}
        placeholder="검색어를 입력하세요"
        autoFocus={!initialKeyword}
      />
    </div>
  )
}

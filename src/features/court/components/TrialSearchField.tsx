import { useState } from 'react'
import { SearchBox } from '../../../shared/components/SearchBox'
import { navigateTo } from '../../../shared/utils/navigation'

/** 재판 검색 API(C103)의 검색어 최대 길이. 넘기면 서버가 400을 돌려준다. */
const KEYWORD_MAX_LENGTH = 40

/** 검색 화면 상단 바의 검색 입력. 검색하면 검색어를 주소에 담아 결과 화면으로 이동한다. */
export function TrialSearchField({
  initialKeyword,
  autoFocus = !initialKeyword,
}: { initialKeyword: string; autoFocus?: boolean }) {
  const [value, setValue] = useState(initialKeyword)

  function handleSearch(keyword: string) {
    if (!keyword) return
    const query = new URLSearchParams({ keyword })
    navigateTo('/search?' + query.toString())
  }

  return (
    <div className="min-w-0 flex-1">
      <SearchBox
        value={value}
        onChange={setValue}
        onSearch={handleSearch}
        placeholder="검색어를 입력하세요"
        autoFocus={autoFocus}
        maxLength={KEYWORD_MAX_LENGTH}
        variant="topBar"
      />
    </div>
  )
}

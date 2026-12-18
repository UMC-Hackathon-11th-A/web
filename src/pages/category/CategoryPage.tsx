import '../../features/court/court.css'
import './CategoryPage.css'

import { useEffect, useState } from 'react'
import { getCategories, type ApiResult } from '../../features/court/api/courtApi'
import { CategoryRow } from '../../features/court/components/CategoryRow'
import type { Category } from '../../features/court/types'
import { Button } from '../../shared/components/Button'

type CategoryState = ApiResult<Category[]> | { status: 'loading' }

/** P-110 카테고리 분류 */
export function CategoryPage({ request }: { request?: typeof fetch }) {
  const [state, setState] = useState<CategoryState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getCategories(controller.signal, request)
      .then((result) => {
        if (!controller.signal.aborted) setState(result)
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'failed' })
      })

    return () => controller.abort()
  }, [attempt, request])

  function handleRetry() {
    setState({ status: 'loading' })
    setAttempt((previous) => previous + 1)
  }

  return (
    <section className="category-page" aria-label="카테고리">
      {state.status === 'loading' && (
        <p role="status" className="court-status">
          카테고리를 불러오는 중이에요.
        </p>
      )}
      {state.status === 'unauthorized' && (
        <p role="status" className="court-status">
          카테고리를 보려면 로그인해 주세요.
        </p>
      )}
      {(state.status === 'failed' || state.status === 'notFound') && (
        <div className="court-error">
          <p role="status" className="court-status">
            카테고리를 불러오지 못했어요.
          </p>
          <Button variant="secondary" size="medium" onClick={handleRetry}>
            다시 시도
          </Button>
        </div>
      )}
      {state.status === 'loaded' && (
        <ul className="category-page-list">
          {state.data.map((category) => (
            <li key={category.categoryId}>
              <CategoryRow category={category} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

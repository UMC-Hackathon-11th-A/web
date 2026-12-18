import { useEffect, useState } from 'react'
import { getCategories, type ApiResult } from '../../features/court/api/courtApi'
import { CategoryRow } from '../../features/court/components/CategoryRow'
import {
  RetryMessage,
  StatusMessage,
} from '../../shared/components/StatusMessage'
import type { Category } from '../../features/court/types/trial'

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
    <section className="py-2" aria-label="카테고리">
      {state.status === 'loading' && (
        <StatusMessage>카테고리를 불러오는 중이에요.</StatusMessage>
      )}
      {state.status === 'unauthorized' && (
        <StatusMessage>카테고리를 보려면 로그인해 주세요.</StatusMessage>
      )}
      {(state.status === 'failed' || state.status === 'notFound') && (
        <RetryMessage onRetry={handleRetry}>
          카테고리를 불러오지 못했어요.
        </RetryMessage>
      )}
      {state.status === 'loaded' && (
        <ul className="m-0 list-none p-0">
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

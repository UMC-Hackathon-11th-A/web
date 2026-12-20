import { CategoryRow } from '../../features/court/components/CategoryRow'
import { useCategories } from '../../features/court/hooks/useCategories'
import { ScreenSkeleton } from '../../shared/components/ScreenSkeleton'
import { SectionHeader } from '../../shared/components/SectionHeader'
import {
  RetryMessage,
  StatusMessage,
} from '../../shared/components/StatusMessage'

/** P-110 카테고리 분류 */
export function CategoryPage({ request }: { request?: typeof fetch }) {
  const { state, retry } = useCategories(request)

  return (
    <section className="pt-6 pb-2.5" aria-label="카테고리">
      <SectionHeader>카테고리</SectionHeader>
      <div className="mt-4">
        {state.status === 'loading' && <ScreenSkeleton screen="categories" />}
        {state.status === 'unauthorized' && (
          <StatusMessage>카테고리를 보려면 로그인해 주세요.</StatusMessage>
        )}
        {(state.status === 'failed' || state.status === 'notFound') && (
          <RetryMessage onRetry={retry}>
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
      </div>
    </section>
  )
}

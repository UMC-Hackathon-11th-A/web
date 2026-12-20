import { TRIAL_WRITE_PATH } from '../../app/routes/routes'
import { CategoryRow } from '../../features/court/components/CategoryRow'
import { useCategories } from '../../features/court/hooks/useCategories'
import { AppLink } from '../../shared/components/AppLink'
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
      <div className="flex items-center justify-between gap-3">
        <SectionHeader>카테고리</SectionHeader>
        <AppLink
          className="text-[14px]/[22px] font-bold text-ui-primary-dark no-underline focus-visible:outline-ui-primary min-[1024px]:hidden"
          href={TRIAL_WRITE_PATH}
        >
          글쓰기
        </AppLink>
      </div>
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

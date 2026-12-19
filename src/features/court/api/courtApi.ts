import { apiUrl } from '../../../shared/api/apiUrl'
import { createTabResource } from '../../../shared/api/tabResource'
import { rememberCategoryName } from './categoryNames'
import type { Category, TrialPage, TrialSort } from '../types/trial'

export type ApiResult<T> =
  | { status: 'loaded'; data: T }
  | { status: 'unauthorized' | 'notFound' | 'failed' }

async function getData<T>(
  path: string,
  signal: AbortSignal,
  request: typeof fetch,
  isValid: (data: unknown) => boolean,
): Promise<ApiResult<T>> {
  const response = await request(apiUrl(path), { signal })

  if (response.status === 401) return { status: 'unauthorized' }
  if (response.status === 404) return { status: 'notFound' }
  if (!response.ok) return { status: 'failed' }

  const result: { success?: boolean; data?: unknown } = await response.json()
  if (result?.success !== true || !isValid(result.data)) {
    return { status: 'failed' }
  }

  return { status: 'loaded', data: result.data as T }
}

/** 카테고리 탭에 표시할 고정 카테고리 목록 (C101) */
export async function getCategories(
  signal: AbortSignal,
  request: typeof fetch = fetch,
) {
  const result = await getData<Category[]>('/api/categories', signal, request, Array.isArray)
  if (result.status === 'loaded' && !signal.aborted) {
    for (const { categoryId, name } of result.data) rememberCategoryName(categoryId, name)
  }
  return result
}

export const categoriesResource = createTabResource(getCategories, (result) => result.status === 'loaded')

/** 재판 제목 검색 (C103). 모든 카테고리를 대상으로 한다. */
export function searchTrials(
  params: { keyword: string; sort: TrialSort; page: number },
  signal: AbortSignal,
  request: typeof fetch = fetch,
) {
  const query = new URLSearchParams({
    keyword: params.keyword,
    sort: params.sort,
    page: String(params.page),
  })

  return getData<TrialPage>(
    '/api/trials?' + query.toString(),
    signal,
    request,
    (data) => Array.isArray((data as TrialPage | undefined)?.content),
  )
}

/** 카테고리별 재판 목록 (C102) */
export function getCategoryTrials(
  params: { categoryId: number; sort: TrialSort; page: number },
  signal: AbortSignal,
  request: typeof fetch = fetch,
) {
  const query = new URLSearchParams({
    categoryId: String(params.categoryId),
    sort: params.sort,
    page: String(params.page),
  })

  return getData<TrialPage>(
    '/api/trials?' + query.toString(),
    signal,
    request,
    (data) => Array.isArray((data as TrialPage | undefined)?.content),
  )
}

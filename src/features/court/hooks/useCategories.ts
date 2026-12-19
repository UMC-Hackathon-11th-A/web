import { useTabResource } from '../../../shared/hooks/useTabResource'
import { categoriesResource } from '../api/courtApi'

export function useCategories(request: typeof fetch = fetch, enabled = true) {
  const { state, retry } = useTabResource(categoriesResource, request, enabled)
  return { state: state.status === 'loaded' ? state.data : state, retry }
}

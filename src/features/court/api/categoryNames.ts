import { apiUrl } from '../../../shared/api/apiUrl'

const CACHE_PREFIX = 'dopamine:category-name:' + apiUrl('/api/categories') + ':'

export function readCategoryName(categoryId: number) {
  try {
    return window.sessionStorage.getItem(CACHE_PREFIX + categoryId) || ''
  } catch {
    return ''
  }
}

export function rememberCategoryName(categoryId: number, name: string) {
  if (!Number.isSafeInteger(categoryId) || typeof name !== 'string' || !name.trim()) return

  try {
    window.sessionStorage.setItem(CACHE_PREFIX + categoryId, name)
  } catch {
    return
  }
}

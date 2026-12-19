export const TITLE_EARNED_EVENT = 'dopamine:title-earned'

export function showEarnedTitle(title: string | null | undefined) {
  if (typeof title === 'string' && title.trim()) {
    window.dispatchEvent(new CustomEvent<string>(TITLE_EARNED_EVENT, { detail: title }))
  }
}

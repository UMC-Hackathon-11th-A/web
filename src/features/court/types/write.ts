/** 글쓰기(W101) 입력 규칙. 서버 검증과 같은 값이다. */
export const TITLE_MIN_LENGTH = 5
export const TITLE_MAX_LENGTH = 40
export const BODY_MIN_LENGTH = 10
export const BODY_MAX_LENGTH = 2000
export const OPTION_MAX_LENGTH = 80

export interface TrialDraft {
  categoryId: number | null
  title: string
  body: string
  optionA: string
  optionB: string
}

export type DraftField = 'title' | 'body' | 'optionA' | 'optionB'

export type DraftErrors = Partial<Record<DraftField, string>>

export const EMPTY_DRAFT: TrialDraft = {
  categoryId: null,
  title: '',
  body: '',
  optionA: '',
  optionB: '',
}

/** 입력칸마다 잘못된 이유를 돌려준다. 문제가 없는 칸은 빠진다. */
export function validateDraft(draft: TrialDraft): DraftErrors {
  const title = draft.title.trim()
  const body = draft.body.trim()
  const optionA = draft.optionA.trim()
  const optionB = draft.optionB.trim()
  const errors: DraftErrors = {}

  if (!title) errors.title = '제목을 입력해 주세요'
  else if (title.length < TITLE_MIN_LENGTH) {
    errors.title = '제목은 ' + TITLE_MIN_LENGTH + '자 이상 입력해 주세요'
  }

  if (!body) errors.body = '본문을 입력해 주세요'
  else if (body.length < BODY_MIN_LENGTH) {
    errors.body = '본문은 ' + BODY_MIN_LENGTH + '자 이상 입력해 주세요'
  }

  if (!optionA) errors.optionA = '선택지를 입력해 주세요'
  if (!optionB) errors.optionB = '선택지를 입력해 주세요'
  if (optionA && optionA === optionB) {
    errors.optionB = '선택지 이름이 서로 같아요'
  }

  return errors
}

/** 카테고리를 골랐고 모든 칸이 규칙을 지키면 등록할 수 있다. */
export function canSubmitDraft(draft: TrialDraft) {
  return (
    draft.categoryId !== null && Object.keys(validateDraft(draft)).length === 0
  )
}

/** 지금까지 입력한 내용이 있는지. 나갈 때 확인 창을 띄울지 정한다. */
export function isDraftDirty(draft: TrialDraft) {
  return (
    draft.categoryId !== null ||
    Boolean(draft.title || draft.body || draft.optionA || draft.optionB)
  )
}

import { WriteError, WriteInput } from './WriteInput'
import { WriteTextArea } from './WriteTextArea'
import { CategorySelect } from './CategorySelect'
import type { Category } from '../types/trial'
import {
  BODY_MAX_LENGTH,
  OPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  type DraftErrors,
  type DraftField,
  type TrialDraft,
} from '../types/write'

interface TrialWriteFormProps {
  draft: TrialDraft
  errors: DraftErrors
  categories: Category[]
  categoriesMessage?: string
  submitError: string
  onChange: <K extends keyof TrialDraft>(field: K, value: TrialDraft[K]) => void
  onBlur: (field: DraftField) => void
}

/** 글쓰기 입력 영역: 카테고리, 제목, 본문, 선택지 A·B (Figma P-112) */
export function TrialWriteForm({
  draft,
  errors,
  categories,
  categoriesMessage,
  submitError,
  onChange,
  onBlur,
}: TrialWriteFormProps) {
  return (
    <div className="grid gap-6 pt-1 pb-2.5 min-[1024px]:pt-6">
      <CategorySelect
        categories={categories}
        value={draft.categoryId}
        unavailableMessage={categoriesMessage}
        onChange={(categoryId) => onChange('categoryId', categoryId)}
      />
      <WriteInput
        label="제목"
        value={draft.title}
        placeholder="예) 라면에 계란, 풀어야 한다?"
        maxLength={TITLE_MAX_LENGTH}
        error={errors.title}
        onChange={(value) => onChange('title', value)}
        onBlur={() => onBlur('title')}
      />
      <WriteTextArea
        label="본문"
        value={draft.body}
        placeholder="상황을 자세히 적어주세요."
        maxLength={BODY_MAX_LENGTH}
        error={errors.body}
        onChange={(value) => onChange('body', value)}
        onBlur={() => onBlur('body')}
      />
      <div className="grid gap-2">
        <WriteInput
          label="선택지"
          leading="A"
          value={draft.optionA}
          placeholder="예) 헤어질 만한 사유다"
          maxLength={OPTION_MAX_LENGTH}
          error={errors.optionA}
          onChange={(value) => onChange('optionA', value)}
          onBlur={() => onBlur('optionA')}
        />
        <WriteInput
          ariaLabel="선택지 B"
          leading="B"
          value={draft.optionB}
          placeholder="예) 아직은 아니다"
          maxLength={OPTION_MAX_LENGTH}
          error={errors.optionB}
          onChange={(value) => onChange('optionB', value)}
          onBlur={() => onBlur('optionB')}
        />
      </div>
      {submitError && <WriteError>{submitError}</WriteError>}
    </div>
  )
}

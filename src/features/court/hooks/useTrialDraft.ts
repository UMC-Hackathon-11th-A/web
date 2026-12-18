import { useEffect, useRef, useState } from 'react'
import { createTrial } from '../api/writeApi'
import {
  canSubmitDraft,
  EMPTY_DRAFT,
  isDraftDirty,
  validateDraft,
  type DraftErrors,
  type DraftField,
  type TrialDraft,
} from '../types/write'

/** 글쓰기 입력 상태. 입력칸을 떠난 칸에만 오류를 보여 주고, 등록 실패해도 입력은 남긴다. */
export function useTrialDraft(request?: typeof fetch) {
  const [draft, setDraft] = useState<TrialDraft>(EMPTY_DRAFT)
  const [touched, setTouched] = useState<Partial<Record<DraftField, boolean>>>(
    {},
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  const allErrors = validateDraft(draft)
  const errors: DraftErrors = {}
  for (const field of Object.keys(allErrors) as DraftField[]) {
    if (touched[field]) errors[field] = allErrors[field]
  }

  function handleChange<K extends keyof TrialDraft>(
    field: K,
    value: TrialDraft[K],
  ) {
    setDraft((previous) => ({ ...previous, [field]: value }))
    setSubmitError('')
  }

  function handleBlur(field: DraftField) {
    setTouched((previous) => ({ ...previous, [field]: true }))
  }

  async function handleSubmit() {
    if (isSubmitting || !canSubmitDraft(draft)) return
    const controller = new AbortController()
    controllerRef.current = controller
    setIsSubmitting(true)
    setSubmitError('')

    try {
      const result = await createTrial(draft, controller.signal, request)
      if (controller.signal.aborted) return
      if (result.status === 'created') {
        // 뒤로 가기로 빈 글쓰기 화면에 돌아오지 않도록 기록을 바꿔 상세로 보낸다.
        window.location.replace('/trials/' + result.trialId)
        return
      }
      if (result.status === 'invalid') setSubmitError(result.message)
      else if (result.status === 'failed') {
        setSubmitError('등록하지 못했어요. 잠시 뒤 다시 시도해 주세요.')
      }
    } catch {
      if (!controller.signal.aborted) {
        setSubmitError('등록하지 못했어요. 네트워크를 확인해 주세요.')
      }
    }
    if (!controller.signal.aborted) setIsSubmitting(false)
  }

  return {
    draft,
    errors,
    isDirty: isDraftDirty(draft),
    canSubmit: canSubmitDraft(draft),
    isSubmitting,
    submitError,
    handleChange,
    handleBlur,
    handleSubmit,
  }
}

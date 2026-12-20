import { useEffect, useState } from 'react'
import { getCategories } from '../../features/court/api/courtApi'
import { TrialWriteForm } from '../../features/court/components/TrialWriteForm'
import { useTrialDraft } from '../../features/court/hooks/useTrialDraft'
import type { Category } from '../../features/court/types/trial'
import { BottomSheet } from '../../shared/components/BottomSheet'
import { Button } from '../../shared/components/Button'
import { EditorFrame } from '../../shared/components/EditorFrame'
import { Spinner } from '../../shared/components/Spinner'
import { RequireAuth } from '../../shared/components/RequireAuth'
import { TopBar } from '../../shared/components/TopBar'

// 이전 화면이 없으면(주소로 바로 들어온 경우) 홈으로 간다.
function leaveWrite() {
  if (window.history.length > 1) window.history.back()
  else window.location.assign('/')
}

/** P-112 글쓰기. 입력한 내용이 있으면 닫을 때 확인하고, 등록하면 재판 상세로 간다. */
export function WritePage({ request }: { request?: typeof fetch }) {
  return (
    <RequireAuth>
      <WriteScreen request={request} />
    </RequireAuth>
  )
}

function WriteScreen({ request }: { request?: typeof fetch }) {
  const [categories, setCategories] = useState<Category[]>([])
  const [categoriesMessage, setCategoriesMessage] = useState('')
  const [isLeaveOpen, setIsLeaveOpen] = useState(false)
  const form = useTrialDraft(request)

  useEffect(() => {
    const controller = new AbortController()

    getCategories(controller.signal, request)
      .then((result) => {
        if (controller.signal.aborted) return
        if (result.status === 'loaded') setCategories(result.data)
        else setCategoriesMessage('카테고리를 불러오지 못했어요')
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setCategoriesMessage('카테고리를 불러오지 못했어요')
        }
      })

    return () => controller.abort()
  }, [request])

  function handleClose() {
    if (form.isDirty) setIsLeaveOpen(true)
    else leaveWrite()
  }

  const isSubmitDisabled = !form.canSubmit || form.isSubmitting

  return (
    <EditorFrame
      header={
        <TopBar
          variant="close"
          title="글쓰기"
          className="w-full gap-4 border-b-0 px-2 min-[1024px]:mt-3 min-[1024px]:min-h-[30px] min-[1024px]:gap-1 min-[1024px]:pr-2 min-[1024px]:pl-1"
          titleClassName="min-[1024px]:text-[22px]/[30px]"
          dismissClassName="min-[1024px]:h-[30px] min-[1024px]:justify-items-start"
          onClose={handleClose}
          action={
            <button
              type="button"
              className="h-11 cursor-pointer border-0 bg-transparent px-2 text-[14px]/[22px] font-bold text-ui-primary disabled:cursor-default disabled:text-ui-disabled min-[1024px]:h-[30px] min-[1024px]:px-0"
              disabled={isSubmitDisabled}
              onClick={() => void form.handleSubmit()}
            >
              {form.isSubmitting ? <Spinner label="게시글 등록 중">등록</Spinner> : '등록'}
            </button>
          }
        />
      }
    >
      <TrialWriteForm
        draft={form.draft}
        errors={form.errors}
        categories={categories}
        categoriesMessage={categoriesMessage}
        submitError={form.submitError}
        onChange={form.handleChange}
        onBlur={form.handleBlur}
      />
      <BottomSheet
        open={isLeaveOpen}
        title="작성 중인 글이 사라져요. 나갈까요?"
        onClose={() => setIsLeaveOpen(false)}
      >
        <div className="flex gap-2 pt-2">
          <Button
            variant="ghost"
            className="flex-1"
            onClick={() => setIsLeaveOpen(false)}
          >
            계속 작성
          </Button>
          <Button className="flex-1" onClick={leaveWrite}>
            나가기
          </Button>
        </div>
      </BottomSheet>
    </EditorFrame>
  )
}

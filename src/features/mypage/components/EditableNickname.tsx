import { useEffect, useId, useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import closeIcon from '../../../assets/ui/17fa0809329afe9f.svg'
import checkIcon from '../../../assets/ui/0a6f08ac1a8e737e.svg'
import pencilIcon from '../../../assets/ui/b2d77fb4c619e3b7.svg'
import { authFetch } from '../../../shared/api/authFetch'
import { Spinner } from '../../../shared/components/Spinner'
import { cn } from '../../../shared/utils/cn'
import { updateNickname } from '../api/myApi'

const NICKNAME_PATTERN = /^[가-힣A-Za-z0-9]{2,10}$/
const EDIT_ACTION_CLASS =
  'grid size-10 shrink-0 cursor-pointer place-items-center rounded-[10px] border-0 bg-transparent p-0 hover:bg-ui-field focus-visible:outline-2 focus-visible:outline-ui-primary disabled:cursor-default disabled:opacity-50'

interface EditableNicknameProps {
  nickname: string
  request?: typeof fetch
  className?: string
  children?: ReactNode
}

export function EditableNickname({ nickname, request = authFetch, className, children }: EditableNicknameProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const saving = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)
  const errorId = useId()
  const isEditing = draft !== null

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    } else if (restoreFocus.current) {
      restoreFocus.current = false
      editButtonRef.current?.focus()
    }
  }, [isEditing])

  function handleClose() {
    restoreFocus.current = true
    setError('')
    setDraft(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
    if (event.key === 'Escape' && !saving.current) {
      event.preventDefault()
      handleClose()
    }
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    if (saving.current || event.nativeEvent.target === editButtonRef.current || event.currentTarget.contains(event.relatedTarget)) return
    setDraft(null)
    setError('')
  }

  function handleActionPointerDown(event: PointerEvent<HTMLButtonElement>) {
    event.preventDefault()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (draft === null || saving.current) return

    const nextNickname = draft.trim()
    if (nextNickname === nickname) {
      handleClose()
      return
    }
    if (!NICKNAME_PATTERN.test(nextNickname)) {
      setError('닉네임은 한글·영문·숫자 2~10자로 입력해 주세요.')
      inputRef.current?.focus()
      return
    }

    saving.current = true
    setIsSaving(true)
    setError('')
    try {
      await updateNickname(nextNickname, request)
      handleClose()
    } catch (error) {
      setError(error instanceof Error && !(error instanceof TypeError)
        ? error.message
        : '닉네임을 변경하지 못했어요. 다시 시도해 주세요.')
      inputRef.current?.focus()
    } finally {
      saving.current = false
      setIsSaving(false)
    }
  }

  return (
    <div className="grid w-full min-w-0 gap-1">
      <div className="flex w-full min-w-0 flex-wrap items-center gap-2">
        <form className="relative max-w-full min-w-[min(100%,232px)]" aria-busy={isSaving} onBlur={handleBlur} onKeyDown={handleKeyDown} onSubmit={handleSubmit}>
          <div className={cn('flex min-h-11 items-center', isEditing && 'invisible')}>
            <h1 className={cn('m-0 font-bold break-all text-ui-strong', className)}>{nickname}</h1>
            <button
              ref={editButtonRef}
              type="button"
              aria-label="닉네임 수정"
              className="grid size-11 shrink-0 cursor-pointer items-center justify-items-start rounded-[10px] border-0 bg-transparent py-0 pr-0 pl-1.5 hover:bg-ui-field focus-visible:outline-2 focus-visible:outline-ui-primary"
              onClick={() => setDraft(nickname)}
            >
              <img className="size-4 opacity-75 grayscale" src={pencilIcon} alt="" />
            </button>
          </div>
          {isEditing && (
            <div className="absolute inset-0 flex items-center gap-1">
              <input
                ref={inputRef}
                value={draft}
                maxLength={10}
                autoComplete="nickname"
                enterKeyHint="done"
                aria-label="닉네임"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                readOnly={isSaving}
                className={cn(
                  'box-border h-10 w-36 min-w-0 rounded-[10px] border border-ui-border bg-white px-2.5 text-[16px] font-semibold text-ui-strong focus-visible:outline-2 focus-visible:outline-ui-primary',
                  error && 'border-ui-danger',
                )}
                onChange={(event) => {
                  setDraft(event.currentTarget.value)
                  setError('')
                }}
              />
              <button type="submit" aria-label="닉네임 저장" disabled={isSaving} className={EDIT_ACTION_CLASS} onPointerDown={handleActionPointerDown}>
                {isSaving ? <Spinner label="닉네임 저장 중" /> : <img className="size-4" src={checkIcon} alt="" />}
              </button>
              <button type="button" aria-label="닉네임 수정 취소" disabled={isSaving} className={EDIT_ACTION_CLASS} onPointerDown={handleActionPointerDown} onClick={handleClose}>
                <img className="size-4" src={closeIcon} alt="" />
              </button>
            </div>
          )}
        </form>
        {children}
      </div>
      {error && <p id={errorId} role="alert" className="m-0 text-[13px] text-ui-danger">{error}</p>}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import HabitList from './HabitList'
import { getHabitNameError } from '../../utils/habitName'

export default function HabitManager({
  open,
  onClose,
  habits,
  onSave,
  onDelete,
  busy,
  pendingAction,
  error,
  mutationError,
  onClearError,
  onRetry,
}) {
  const dialogRef = useRef(null)
  const editorRef = useRef(null)
  const submittingRef = useRef(false)
  const mountedRef = useRef(false)
  const [habitName, setHabitName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [inputError, setInputError] = useState('')
  const nameLength = Array.from(habitName.trim()).length
  const validationError = getHabitNameError(habitName)
  const fieldError = inputError || (nameLength > 30 ? validationError : '') || mutationError
  const saving = pendingAction?.type === 'create' || pendingAction?.type === 'rename'

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  function resetEditor() {
    setHabitName('')
    setEditingId(null)
    setInputError('')
  }

  function openEditor(habit = null) {
    if (busy || submittingRef.current) return
    setHabitName(habit?.name ?? '')
    setEditingId(habit?.id ?? null)
    setInputError('')
    onClearError()
    editorRef.current.showModal()
  }

  function closeEditor() {
    if (pendingAction || submittingRef.current) return
    resetEditor()
    onClearError()
    editorRef.current.close()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy || submittingRef.current) return
    if (validationError) {
      setInputError(validationError)
      return
    }
    submittingRef.current = true
    setInputError('')
    try {
      const succeeded = await onSave(habitName, editingId)
      if (succeeded && mountedRef.current) {
        resetEditor()
        editorRef.current.close()
      }
    } finally {
      submittingRef.current = false
    }
  }

  useEffect(() => {
    if (open && !dialogRef.current.open) {
      dialogRef.current.showModal()
    } else if (!open) {
      editorRef.current.close()
      dialogRef.current.close()
    }
  }, [open])

  return (
    <>
      <dialog
        ref={dialogRef}
        onCancel={(event) => {
          event.preventDefault()
          if (!pendingAction) onClose()
        }}
        onClose={() => {
          if (!dialogRef.current.open) onClose()
        }}
        aria-labelledby="habit-manager-title"
        className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_32px)] max-w-[600px] overflow-y-auto rounded-2xl border border-line bg-white px-6 py-10 text-text shadow-xl backdrop:bg-black/40 sm:p-8"
      >
        <h2 id="habit-manager-title" className="text-center text-[24px] font-extrabold text-text">
          습관 목록
        </h2>
        <div className="py-12">
          <p className="mb-4 text-center text-sm text-text-sub">
            습관 이름을 누르면 수정할 수 있어요.
          </p>
          {error && (
            <div role="alert" className="mb-4 text-center text-sm text-pink-dark">
              <p>{error}</p>
              <button
                type="button"
                onClick={onRetry}
                disabled={busy}
                className="mt-2 underline disabled:opacity-40"
              >
                다시 불러오기
              </button>
            </div>
          )}
          {mutationError && (
            <p role="alert" className="mb-4 text-center text-sm text-pink-dark">
              {mutationError}
            </p>
          )}
          {busy && (
            <p role="status" className="mb-4 text-center text-sm text-text-sub">
              처리 중이에요…
            </p>
          )}
          <HabitList
            habits={habits}
            onDelete={onDelete}
            onEdit={openEditor}
            showDeleteButton
            busy={busy}
          />
          <button
            type="button"
            aria-label="습관 추가"
            aria-haspopup="dialog"
            disabled={busy}
            onClick={() => openEditor()}
            className="mx-auto block w-[400px] max-w-[calc(100%_-_120px)] cursor-pointer rounded-xl border border-text px-6 py-3 text-[24px] text-text hover:bg-bg disabled:cursor-not-allowed disabled:opacity-40"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={!!pendingAction}
          className="w-full cursor-pointer rounded-xl border border-line px-6 py-3 text-text hover:bg-bg disabled:cursor-wait disabled:opacity-40"
        >
          닫기
        </button>
      </dialog>

      <dialog
        ref={editorRef}
        onCancel={(event) => {
          event.preventDefault()
          closeEditor()
        }}
        onClose={() => {
          if (!editorRef.current.open && !submittingRef.current) resetEditor()
        }}
        aria-labelledby="habit-editor-title"
        className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_32px)] max-w-[480px] overflow-y-auto rounded-2xl border border-line bg-white p-6 text-text shadow-xl backdrop:bg-black/40 sm:p-8"
      >
        <h2 id="habit-editor-title" className="text-center text-[24px] font-extrabold">
          {editingId == null ? '습관 추가' : '습관 이름 수정'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="py-8">
            <label htmlFor="habit-name" className="mb-2 block text-[14px] font-semibold">
              습관 이름
            </label>
            <input
              id="habit-name"
              type="text"
              value={habitName}
              disabled={busy}
              onChange={(event) => {
                setHabitName(event.target.value)
                setInputError('')
                onClearError()
              }}
              aria-invalid={!!fieldError}
              aria-describedby="habit-name-help habit-name-error"
              placeholder="예: 매일 책 10페이지 읽기"
              className="w-full rounded-xl border border-line px-4 py-3 text-text placeholder:text-text-sub focus:border-text focus:outline-none disabled:opacity-60"
            />
            <p id="habit-name-help" className="mt-2 text-right text-xs text-text-sub">
              {nameLength}/30자 · 앞뒤 공백 제외
            </p>
            <p
              id="habit-name-error"
              role={fieldError ? 'alert' : undefined}
              className="mt-2 text-[14px] text-pink-dark"
            >
              {fieldError}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={closeEditor}
              disabled={!!pendingAction}
              className="flex-1 cursor-pointer rounded-xl border border-line px-6 py-3 text-text hover:bg-bg disabled:cursor-wait disabled:opacity-40"
            >
              닫기
            </button>
            <button
              type="submit"
              disabled={busy || !!validationError}
              className="flex-1 cursor-pointer rounded-xl border border-line bg-green px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? '저장 중…' : '저장'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}

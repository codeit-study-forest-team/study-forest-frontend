import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import HabitList from './HabitList'
import { addDummyHabit } from './dummyHabits'

// DB 연결 시 handleSaveHabit에서 addDummyHabit를 실제 생성 API 요청으로 교체합니다.
// API 응답으로 갱신한 목록을 onHabitsChange에 전달하면 페이지와 모달에 함께 반영됩니다.
// import axiosInstance from '../../api/axiosInstance'

export default function HabitManager({ open, onClose, habits, onHabitsChange, onDelete, loadError }) {
  const { studyId } = useParams()
  const dialogRef = useRef(null)
  const addDialogRef = useRef(null)
  const [habitName, setHabitName] = useState('')
  const [saveError, setSaveError] = useState('')

  function closeAddDialog() {
    setHabitName('')
    setSaveError('')
    addDialogRef.current.close()
  }

  function handleSaveHabit() {
    try {
      onHabitsChange(addDummyHabit(studyId, habitName))
      closeAddDialog()
    } catch {
      setSaveError('저장하지 못했어요. 브라우저 저장 공간을 확인하고 다시 시도해 주세요.')
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open) {
      if (addDialogRef.current.open) addDialogRef.current.close()
      if (dialog.open) dialog.close()
    }
  }, [open])

  return (
    <>
      <dialog
        ref={dialogRef}
        onCancel={onClose}
        onClose={() => { if (!dialogRef.current.open) onClose() }}
        aria-labelledby='habit-manager-title'
        className='fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_32px)] max-w-[600px] overflow-y-auto rounded-2xl border border-line bg-white px-6 py-10 text-text shadow-xl backdrop:bg-black/40 sm:p-8'
      >
        <h2 id='habit-manager-title' className='text-center text-[24px] font-extrabold text-text'>습관 목록</h2>
        <div className='py-12'>
          {loadError && <p role='alert' className='mb-4 text-center text-text-sub'>{loadError}</p>}
          <HabitList habits={habits} onDelete={onDelete} showDeleteButton />
          <button
            type='button'
            aria-label='습관 추가'
            aria-haspopup='dialog'
            disabled={!!loadError}
            onClick={() => { setSaveError(''); addDialogRef.current.showModal() }}
            className='mx-auto block w-[400px] max-w-[calc(100%_-_120px)] cursor-pointer rounded-xl border border-text px-6 py-3 text-[24px] text-text hover:bg-bg disabled:cursor-not-allowed disabled:opacity-40'
          >
            +
          </button>
        </div>
        <button type='button' onClick={onClose} className='w-full cursor-pointer rounded-xl border border-line px-6 py-3 text-text hover:bg-bg'>닫기</button>
      </dialog>

      <dialog
        ref={addDialogRef}
        onClose={() => { if (!addDialogRef.current.open) { setHabitName(''); setSaveError('') } }}
        aria-labelledby='habit-add-title'
        className='fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_32px)] max-w-[480px] overflow-y-auto rounded-2xl border border-line bg-white p-6 text-text shadow-xl backdrop:bg-black/40 sm:p-8'
      >
        <h2 id='habit-add-title' className='text-center text-[24px] font-extrabold'>습관 추가</h2>
        <div className='py-8'>
          <label htmlFor='habit-name' className='mb-2 block text-[14px] font-semibold'>추가할 습관</label>
          <input
            id='habit-name'
            type='text'
            value={habitName}
            onChange={(event) => { setHabitName(event.target.value); setSaveError('') }}
            aria-invalid={!!saveError}
            aria-describedby={saveError ? 'habit-save-error' : undefined}
            placeholder='예: 매일 책 10페이지 읽기'
            className='w-full rounded-xl border border-line px-4 py-3 text-text placeholder:text-text-sub focus:border-text focus:outline-none'
          />
          {saveError && <p id='habit-save-error' role='alert' className='mt-2 text-[14px] text-pink-dark'>{saveError}</p>}
        </div>
        <div className='flex gap-3'>
          <button type='button' onClick={closeAddDialog} className='flex-1 cursor-pointer rounded-xl border border-line px-6 py-3 text-text hover:bg-bg'>닫기</button>
          <button type='button' onClick={handleSaveHabit} disabled={!habitName.trim()} className='flex-1 cursor-pointer rounded-xl border border-line bg-green px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-40'>저장</button>
        </div>
      </dialog>
    </>
  )
}

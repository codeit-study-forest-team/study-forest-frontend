import { useEffect, useState } from 'react'
import { generatePath, Link, useParams } from 'react-router-dom'
import HabitList from '../components/habit/HabitList'
import HabitManager from '../components/habit/HabitManager'
import { deleteDummyHabit, getDummyHabits } from '../components/habit/dummyHabits'
import { ROUTES } from '../constants/routes'

// DB 연결 시 아래 import와 조회 예시의 주석을 해제하세요.
// import axiosInstance from '../api/axiosInstance'

function formatCurrentTime(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = date.getHours()
  const period = hours < 12 ? '오전' : '오후'
  const hour = String(hours % 12 || 12).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')

  return `${year}-${month}-${day} ${period} ${hour}:${minute}`
}

export default function HabitPage() {
  const { studyId } = useParams()
  const [currentTime, setCurrentTime] = useState(() => new Date())
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false)
  const [habits, setHabits] = useState([])
  const [selectedHabitIds, setSelectedHabitIds] = useState([])
  const [loadError, setLoadError] = useState('')

  // 페이지와 모달이 같은 목록 상태를 공유합니다.
  useEffect(() => {
    setIsHabitModalOpen(false)
    setSelectedHabitIds([])
    try {
      setHabits(getDummyHabits(studyId))
      setLoadError('')
    } catch {
      setHabits([])
      setLoadError('저장된 습관 목록을 불러오지 못했어요. 브라우저 저장 공간을 확인해 주세요.')
    }
  }, [studyId])

  function handleHabitsChange(updatedHabits) {
    setHabits(updatedHabits)
    setSelectedHabitIds((current) => current.filter((id) => updatedHabits.some((habit) => habit.id === id)))
    setLoadError('')
  }

  function handleToggleHabit(habitId) {
    setSelectedHabitIds((current) => current.includes(habitId)
      ? current.filter((id) => id !== habitId)
      : [...current, habitId])
  }

  function handleDeleteHabit(habitId) {
    try {
      handleHabitsChange(deleteDummyHabit(studyId, habitId))
    } catch {
      setLoadError('습관을 삭제하지 못했어요. 브라우저 저장 공간을 확인하고 다시 시도해 주세요.')
    }
  }

  // DB 연결 후에는 위 더미 조회 useEffect를 아래 예시로 교체합니다.
  // 실제 DB 연결은 백엔드에서 처리하며, API 경로와 응답 형식은 팀원과 확인합니다.
  // 예시 응답: [{ id, title }]. 필드명이 다르면 setHabits 전에 변환합니다.
  // handleDeleteHabit의 deleteDummyHabit 호출도 실제 삭제 API로 교체합니다.
  // 공통 HabitList는 그대로 사용하므로 페이지와 모달에 같은 목록이 출력됩니다.
  /*
  useEffect(() => {
    let active = true
    setIsHabitModalOpen(false)
    setSelectedHabitIds([])
    setHabits([])
    setLoadError('')

    async function loadHabits() {
      try {
        const { data } = await axiosInstance.get(`/studies/${encodeURIComponent(studyId)}/habits`)
        if (!Array.isArray(data) || data.some((habit) =>
          !habit || habit.id == null || typeof habit.title !== 'string'
        )) {
          throw new Error('습관 목록의 응답 형식을 확인해 주세요.')
        }
        if (active) setHabits(data)
      } catch (error) {
        if (active) setLoadError(error.message || '습관 목록을 불러오지 못했어요.')
      }
    }

    loadHabits()
    return () => { active = false }
  }, [studyId])
  */

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <main className='flex items-center justify-center'>
      <section className='flex flex-col h-[783px] w-[1168px] shrink-0 bg-white rounded-xl p-10'>
        <article className='flex items-center justify-between gap-4'>
          <p className='text-[32px] font-extrabold'>스터디명</p>
          <nav className='flex items-center gap-3'>
            <Link to={generatePath(ROUTES.FOCUS, { studyId })} className='nav-button rounded-xl border border-line px-6 py-3 text-text-sub'>
              오늘의 집중 &gt;
            </Link>
            <Link to={ROUTES.HOME} className='nav-button rounded-xl border border-line px-6 py-3 text-text-sub'>
              홈 &gt;
            </Link>
          </nav>
        </article>
        <div className="mt-4 text-text-sub text-[14px]">
          현재 시간
        </div>
        <div className="w-fit mt-2 rounded-full border border-line px-3 py-2 text-text text-[14px]">
          {formatCurrentTime(currentTime)}
        </div>
        <article className='relative flex min-h-0 flex-1 flex-col px-6 py-10 mt-6 border border-line rounded-xl'>
          <div className='absolute inset-x-6 top-10 grid grid-cols-[1fr_auto_1fr] items-center gap-x-30'>
            <p className='col-start-2 text-center text-[24px] font-extrabold'>오늘의 습관</p>
            <button
              type='button'
              aria-haspopup='dialog'
              onClick={() => setIsHabitModalOpen(true)}
              className='cursor-pointer justify-self-start text-[16px] text-text-sub hover:text-text'
            >
              목록 수정
            </button>
          </div>
          <div className='my-12 min-h-0 flex-1 overflow-y-auto'>
            <div className={`grid min-h-full ${habits.length > 0 && !loadError ? 'content-start' : 'items-center'}`}>
              {loadError ? (
                <p role='alert' className='text-center text-text-sub'>{loadError}</p>
              ) : habits.length > 0 ? (
                <HabitList
                  habits={habits}
                  label='오늘의 습관 목록'
                  onToggle={handleToggleHabit}
                  selectedHabitIds={selectedHabitIds}
                />
              ) : (
                <p className='text-center text-[20px] text-text-sub'>
                  아직 습관이 없어요<br />목록 수정을 눌러 습관을 생성해보세요
                </p>
              )}
            </div>
          </div>
        </article>
      </section>
      <HabitManager
        open={isHabitModalOpen}
        onClose={() => setIsHabitModalOpen(false)}
        habits={habits}
        onHabitsChange={handleHabitsChange}
        onDelete={handleDeleteHabit}
        loadError={loadError}
      />
    </main>
  )
}

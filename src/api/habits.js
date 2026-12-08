// 프로토타입 저장소. PostgreSQL 연결 시 이 함수들의 내부를 axiosInstance 호출로
// 교체한다. 브라우저는 DB에 직접 연결하지 않고 백엔드 API를 통해 접근한다.
// GET /studies/:studyId/habits?date=YYYY-MM-DD → Habit[]
// POST /studies/:studyId/habits → Habit
// PATCH /studies/:studyId/habits/:habitId/completion { date, completed }
// DELETE /studies/:studyId/habits/:habitId
// Habit: { id: string, title: string, icon: string, completedDates: string[] }
// 현재 변경 함수는 갱신된 Habit[]을 반환한다. 실제 API가 단일 Habit을 반환하면
// 이 저장소 계층에서 목록을 다시 조회하거나 병합해 같은 반환 형식을 유지한다.

const initialHabits = [
  { id: 'habit-1', title: '아침 7시에 일어나기', icon: 'sun', completedDates: [] },
  { id: 'habit-2', title: '책 20페이지 읽기', icon: 'book', completedDates: [] },
  { id: 'habit-3', title: '물 2L 마시기', icon: 'water', completedDates: [] },
  { id: 'habit-4', title: '오늘 배운 내용 기록하기', icon: 'pencil', completedDates: [] },
  { id: 'habit-5', title: '30분 집중해서 공부하기', icon: 'timer', completedDates: [] },
  { id: 'habit-6', title: '자기 전 하루 돌아보기', icon: 'moon', completedDates: [] },
]

export function getLocalDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function readHabits(studyId) {
  const stored = localStorage.getItem(`study-forest:habits:${studyId}`)
  const habits = stored === null ? structuredClone(initialHabits) : JSON.parse(stored)
  if (!Array.isArray(habits) || habits.some((habit) =>
    !habit || typeof habit.id !== 'string' || typeof habit.title !== 'string' ||
    !Array.isArray(habit.completedDates) || habit.completedDates.some((date) => typeof date !== 'string')
  )) {
    throw new Error('저장된 습관 목록을 읽을 수 없어요.')
  }
  return habits
}

function saveHabits(studyId, habits) {
  localStorage.setItem(`study-forest:habits:${studyId}`, JSON.stringify(habits))
  return habits
}

export async function getHabits(studyId) {
  return readHabits(studyId)
}

export async function setHabitCompletion(studyId, habitId, date, completed) {
  return saveHabits(studyId, readHabits(studyId).map((habit) => {
    if (habit.id !== habitId) return habit
    const completedDates = habit.completedDates.filter((value) => value !== date)
    return { ...habit, completedDates: completed ? [...completedDates, date] : completedDates }
  }))
}

export async function createHabit(studyId, title) {
  const trimmedTitle = title.trim()
  const habits = readHabits(studyId)
  if (!trimmedTitle || trimmedTitle.length > 40) throw new Error('습관 이름은 1~40자로 입력해 주세요.')
  if (habits.some((habit) => habit.title === trimmedTitle)) throw new Error('이미 같은 이름의 습관이 있어요.')
  return saveHabits(studyId, [...habits, {
    id: crypto.randomUUID(), title: trimmedTitle, icon: 'sprout', completedDates: [],
  }])
}

export async function deleteHabit(studyId, habitId) {
  return saveHabits(studyId, readHabits(studyId).filter((habit) => habit.id !== habitId))
}

// DB 연결 전 화면 확인용 데이터입니다.
// 목록 출력에 필요한 형식: { id: 고유 ID, title: 습관 이름 }
// 이 배열은 초기값입니다. 화면에서 추가한 데이터는 스터디별 localStorage에 저장합니다.
export const DUMMY_HABITS = [
  { id: 'habit-1', title: '매일 책 10페이지 읽기' },
  { id: 'habit-2', title: '30분 집중해서 공부하기' },
  { id: 'habit-3', title: '물 2L 마시기' },
  { id: 'habit-4', title: '오늘 배운 내용 기록하기' },
]

function getStorageKey(studyId) {
  return `study-forest:dummy-habits:${studyId}`
}

export function getDummyHabits(studyId) {
  const saved = localStorage.getItem(getStorageKey(studyId))
  if (saved === null) return DUMMY_HABITS.map((habit) => ({ ...habit }))

  const habits = JSON.parse(saved)
  if (!Array.isArray(habits) || habits.some((habit) =>
    !habit || typeof habit.id !== 'string' || typeof habit.title !== 'string'
  )) {
    throw new Error('저장된 습관 목록의 형식이 올바르지 않아요.')
  }
  return habits
}

export function addDummyHabit(studyId, title) {
  const trimmedTitle = title.trim()
  const habits = getDummyHabits(studyId)
  const updatedHabits = [...habits, { id: crypto.randomUUID(), title: trimmedTitle }]
  localStorage.setItem(getStorageKey(studyId), JSON.stringify(updatedHabits))
  return updatedHabits
}

export function deleteDummyHabit(studyId, habitId) {
  const updatedHabits = getDummyHabits(studyId).filter((habit) => habit.id !== habitId)
  localStorage.setItem(getStorageKey(studyId), JSON.stringify(updatedHabits))
  return updatedHabits
}

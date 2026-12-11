import axiosInstance from './axiosInstance.js'
import { normalizeHabitName } from '../utils/habitName.js'

const habitsPath = (studyId) => `/studies/${encodeURIComponent(studyId)}/habits`
const habitPath = (studyId, habitId) => `${habitsPath(studyId)}/${encodeURIComponent(habitId)}`
const isDate = (date) => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
const isHabit = (habit) =>
  habit && habit.id != null && typeof habit.name === 'string' && typeof habit.checked === 'boolean'

function readHabit(data) {
  if (!isHabit(data)) throw new Error('서버의 습관 응답 형식이 올바르지 않아요.')
  return data
}

export async function getHabits(studyId, signal) {
  const { data } = await axiosInstance.get(habitsPath(studyId), { signal })
  if (!isDate(data?.date) || !Array.isArray(data.habits) || !data.habits.every(isHabit)) {
    throw new Error('서버의 습관 목록 응답 형식이 올바르지 않아요.')
  }
  return data
}

export async function createHabit(studyId, name, signal) {
  const { data } = await axiosInstance.post(
    habitsPath(studyId),
    { name: normalizeHabitName(name) },
    { signal },
  )
  return readHabit(data)
}

export async function updateHabit(studyId, habitId, name, signal) {
  const { data } = await axiosInstance.patch(
    habitPath(studyId, habitId),
    { name: normalizeHabitName(name) },
    { signal },
  )
  return readHabit(data)
}

// 204 응답에는 본문이 없습니다. 백엔드가 오늘부터 숨기며 이전 체크 기록은 보존합니다.
export async function deleteHabit(studyId, habitId, signal) {
  await axiosInstance.delete(habitPath(studyId, habitId), { signal })
}

export async function setHabitChecked(studyId, habitId, checked, signal) {
  const path = `${habitPath(studyId, habitId)}/check`
  const { data } = checked
    ? await axiosInstance.put(path, undefined, { signal })
    : await axiosInstance.delete(path, { signal })

  if (
    data?.habitId == null ||
    String(data.habitId) !== String(habitId) ||
    !isDate(data.date) ||
    typeof data.checked !== 'boolean'
  ) {
    throw new Error('서버의 습관 체크 응답 형식이 올바르지 않아요.')
  }
  return data
}

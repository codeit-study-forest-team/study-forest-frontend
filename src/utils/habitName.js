export function getHabitNameError(value) {
  const length = Array.from(value.trim()).length
  return length < 1 || length > 30 ? '습관 이름은 앞뒤 공백을 제외하고 1~30자로 입력해 주세요.' : ''
}

export function normalizeHabitName(value) {
  const error = getHabitNameError(value)
  if (error) throw new Error(error)
  return value.trim()
}

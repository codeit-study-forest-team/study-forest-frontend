// 날짜는 모두 "YYYY-MM-DD" 문자열로 다루고, 한국(KST) 기준으로 계산한다. (브라우저 시간대에 영향받지 않음)
const pad = (n) => String(n).padStart(2, '0')
const toStr = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
const parse = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

// 오늘 (KST). 서버가 today를 내려주면 그 값을 우선 사용한다.
export const kstToday = () => toStr(new Date(Date.now() + 9 * 60 * 60 * 1000))

// 그 날이 속한 주의 월요일
export const weekStartOf = (dateStr) => {
  const d = parse(dateStr)
  const dow = d.getUTCDay() // 0=일
  d.setUTCDate(d.getUTCDate() - (dow === 0 ? 6 : dow - 1))
  return toStr(d)
}

// 월~일 7일: [{ date: "2026-12-07", label: "12.7" }, ...]
export const weekDays = (weekStart) =>
  Array.from({ length: 7 }, (_, i) => {
    const d = parse(weekStart)
    d.setUTCDate(d.getUTCDate() + i)
    return {
      date: toStr(d),
      label: `${d.getUTCMonth() + 1}.${d.getUTCDate()}`,
    }
  })

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']

export const addDays = (dateStr, n) => {
  const d = parse(dateStr)
  d.setUTCDate(d.getUTCDate() + n)
  return toStr(d)
}

// 오늘이 맨 오른쪽: [6일 전, ..., 어제, 오늘] → [{ date, label: "12.9", dayName: "수" }]
export const recentDays = (today, n = 7) =>
  Array.from({ length: n }, (_, i) => {
    const date = addDays(today, i - (n - 1))
    const d = parse(date)
    return {
      date,
      label: `${d.getUTCMonth() + 1}.${d.getUTCDate()}`,
      dayName: DAY_NAMES[d.getUTCDay()],
    }
  })

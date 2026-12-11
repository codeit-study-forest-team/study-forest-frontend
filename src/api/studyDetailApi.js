import http from './axiosInstance.js' // 팀의 axios 설정 파일 경로에 맞춰 수정
import { passwordHeaders } from '../utils/studyPassword.js'
import { addDays, kstToday, recentDays } from '../utils/weekDates.js'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// 서버 응답(ERD 필드명) → 화면에서 쓰는 모양. 응답이 달라지면 여기만 고친다.
// - today          : 서버(KST) 기준 오늘 "YYYY-MM-DD". 없으면 브라우저에서 KST로 계산
// - habits[].days  : 최근 7일 7칸, 순서는 [6일 전, ..., 어제, 오늘]. true=체크, false=미체크, null=그날 활성 습관이 아님
const toDetail = (raw) => {
  const today = raw.today ?? kstToday()
  return {
    id: raw.id,
    nickname: raw.nickname,
    name: raw.name,
    description: raw.description,
    backgroundKey: raw.backgroundKey,
    points: raw.points,
    today,
    emojis: raw.emojis ?? raw.topEmojis ?? [], // [{ emoji, count }]
    habits: (raw.habits ?? []).map((h) => ({
      id: h.id,
      name: h.name,
      days: h.days ?? Array(7).fill(false),
    })),
  }
}

/* ---------- 실제 API (엔드포인트는 팀 API 명세에 맞춰 수정) ---------- */
const real = {
  getStudyDetail: async (id) => {
    const [studyResponse, habitsResponse] = await Promise.all([
      http.get(`/studies/${id}`),
      http.get(`/studies/${id}/habits`),
    ])
    const raw = studyResponse.data
    const today = habitsResponse.data?.date ?? raw.today ?? kstToday()
    const todayHabits = Array.isArray(habitsResponse.data?.habits)
      ? habitsResponse.data.habits
      : []
    const todayById = new Map(todayHabits.map((habit) => [String(habit.id), habit]))
    const mergedHabits = (raw.habits ?? []).map((habit) => {
      const current = todayById.get(String(habit.id))
      if (!current) return habit
      todayById.delete(String(habit.id))
      const days = [...(habit.days ?? Array(7).fill(false))]
      days[6] = current.checked
      return { ...habit, days }
    })

    // 상세 응답에 아직 없는 새 습관도 오늘 API를 기준으로 표에 추가한다.
    for (const habit of todayById.values()) {
      const days = recentDays(today).map(({ date }) =>
        date >= habit.activeFrom && (!habit.inactiveFrom || date < habit.inactiveFrom) ? false : null,
      )
      days[6] = habit.checked
      mergedHabits.push({ id: habit.id, name: habit.name, days })
    }

    return toDetail({ ...raw, today, habits: mergedHabits })
  },
  addEmoji: (id, emoji) => http.post(`/studies/${id}/emojis`, { emoji }),
  verifyPassword: (id, password) => http.post(`/studies/${id}/verify-password`, { password }),
  deleteStudy: (id, password) => http.delete(`/studies/${id}`, { data: { password } }),
  // 오늘의 습관 페이지용: 서버가 "오늘(KST)" 날짜로 체크를 켜고 끈다. 날짜는 클라이언트가 보내지 않는다.
  toggleTodayCheck: (id, habitId) =>
    http.patch(`/studies/${id}/habits/${habitId}/check`, null, { headers: passwordHeaders(id) }),
}

/* ---------- 목업 (VITE_USE_MOCK=true) ----------
   서버처럼 "체크한 날짜 목록"을 localStorage에 저장하고, 조회할 때 이번 주 days 7칸을 계산한다.
   그래서 오늘의 습관 페이지에서 toggleTodayCheck 를 호출하면 상세 페이지 기록표에 그대로 반영된다.
   초기화: 개발자도구 > Application > Local Storage 에서 아래 KEY 삭제 */
const KEY = 'study-forest:detail-mock:v3'
const MOCK_PASSWORD = 'ForestDemo2026!'

const seedDb = () => {
  const today = kstToday()
  const ago = (n) => addDays(today, -n) // n일 전 날짜
  const dates = (list) => list.map(ago)
  return {
    emojis: [
      { emoji: '👻', count: 37 },
      { emoji: '👍', count: 11 },
      { emoji: '🤗', count: 9 },
      { emoji: '🔥', count: 3 },
    ],
    habits: [
      {
        id: 1,
        name: '미라클모닝 6시 기상',
        activeFrom: ago(30),
        inactiveFrom: null,
        checks: dates([5, 4, 2]),
      },
      {
        id: 2,
        name: '아침 챙겨 먹기',
        activeFrom: ago(30),
        inactiveFrom: null,
        checks: dates([6, 5, 3, 1]),
      },
      {
        id: 3,
        name: 'React 스터디 책 1챕터 읽기',
        activeFrom: ago(3),
        inactiveFrom: null,
        checks: dates([2]),
      }, // 3일 전에 추가
      {
        id: 4,
        name: '스트레칭',
        activeFrom: ago(30),
        inactiveFrom: null,
        checks: dates([5, 4, 3, 2, 1, 0]),
      }, // 오늘도 체크
    ],
  }
}
const load = () => {
  try {
    const r = localStorage.getItem(KEY)
    if (r) return JSON.parse(r)
  } catch {
    /* 무시 */
  }
  return seedDb()
}
const save = (db) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    /* 무시 */
  }
}
const isActive = (h, date) => date >= h.activeFrom && !(h.inactiveFrom && date >= h.inactiveFrom)

const mock = {
  getStudyDetail: async (id) => {
    const db = load()
    const today = kstToday()
    const week = recentDays(today)
    const raw = await real.getStudyDetail(id)
    return toDetail({
      ...raw,
      today,
      emojis: raw.emojis ?? raw.topEmojis ?? db.emojis,
      habits: db.habits.map((h) => ({
        id: h.id,
        name: h.name,
        days: week.map(({ date }) => (isActive(h, date) ? h.checks.includes(date) : null)),
      })),
    })
  },
  addEmoji: async (id, emoji) => {
    const db = load()
    const e = db.emojis.find((x) => x.emoji === emoji)
    if (e) e.count += 1
    else db.emojis.push({ emoji, count: 1 })
    save(db)
  },
  verifyPassword: async (id, password) => {
    if (password !== MOCK_PASSWORD)
      throw new Error('비밀번호가 일치하지 않습니다. 다시 입력해주세요.')
  },
  deleteStudy: async () => {},
  toggleTodayCheck: async (id, habitId) => {
    const db = load()
    const today = kstToday()
    const h = db.habits.find((x) => x.id === habitId)
    if (!h) throw new Error('습관을 찾을 수 없습니다.')
    if (!isActive(h, today)) throw new Error('오늘은 체크할 수 없는 습관입니다.')
    h.checks = h.checks.includes(today) ? h.checks.filter((d) => d !== today) : [...h.checks, today]
    save(db)
  },
}

const api = USE_MOCK ? mock : real
export const { getStudyDetail, addEmoji, verifyPassword, deleteStudy, toggleTodayCheck } = api

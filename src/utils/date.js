const DAY_MS = 24 * 60 * 60 * 1000
const KST_OFFSET_MS = 9 * 60 * 60 * 1000

// 한국 시간 기준 날짜 번호 (1970-01-01부터 며칠째인지)
function toKstDayNumber(date) {
  return Math.floor((new Date(date).getTime() + KST_OFFSET_MS) / DAY_MS)
}

// "N일째 진행 중" : 만든 날이 1일째 (KST 자정 기준, 요구사항 C-02)
// - 스터디 상세(이재준)에서도 같은 문구가 필요하면 이 함수를 쓴다.
export function getStudyDays(createdAt, now = new Date()) {
  return toKstDayNumber(now) - toKstDayNumber(createdAt) + 1
}

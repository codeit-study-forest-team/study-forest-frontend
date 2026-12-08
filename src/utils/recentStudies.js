// 최근 조회한 스터디 (S-01) : LocalStorage에 스터디 id를 최신순으로 저장한다.
// - 저장 : 스터디 상세 페이지(이재준)에서 진입할 때 addRecentStudy(studyId) 한 줄만 호출하면 된다.
// - 조회 : 홈(박성식)의 useRecentStudies에서 getRecentStudyIds()로 읽는다.
// - 삭제 : 스터디 삭제(이재준) 후, 또는 홈에서 404가 오면 removeRecentStudy(studyId)

const STORAGE_KEY = 'recentStudyIds'
const MAX_COUNT = 3 // 홈 PC 화면에 한 줄로 보이는 개수

export function getRecentStudyIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(ids) ? ids.filter(Number.isInteger) : []
  } catch {
    return [] // 저장값이 깨져 있으면 빈 목록
  }
}

export function addRecentStudy(studyId) {
  const id = Number(studyId)
  const ids = [id, ...getRecentStudyIds().filter((savedId) => savedId !== id)].slice(0, MAX_COUNT)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
}

export function removeRecentStudy(studyId) {
  const id = Number(studyId)
  const ids = getRecentStudyIds().filter((savedId) => savedId !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
}

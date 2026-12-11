// 스터디 비밀번호 보관 (sessionStorage: 탭을 닫으면 사라짐). 스터디별로 따로 저장한다.
const key = (studyId) => `study-password:${studyId}`
// 브라우저가 저장소를 차단한 경우에도 현재 페이지에서 확인한 비밀번호로 요청한다.
const memory = new Map()

export const getStudyPassword = (studyId) => {
  if (memory.has(key(studyId))) return memory.get(key(studyId))
  try {
    return sessionStorage.getItem(key(studyId))
  } catch {
    return null
  }
}
export const saveStudyPassword = (studyId, password) => {
  try {
    sessionStorage.setItem(key(studyId), password)
    memory.delete(key(studyId))
  } catch {
    memory.set(key(studyId), password)
  }
}
export const clearStudyPassword = (studyId) => {
  memory.delete(key(studyId))
  try {
    sessionStorage.removeItem(key(studyId))
  } catch {
    /* 무시 */
  }
}

// 비밀번호가 필요한 API(습관·집중)에서 axios 헤더로 사용: http.patch(url, body, { headers: passwordHeaders(id) })
// 헤더는 ASCII만 허용하므로 인코딩해서 보낸다 → 서버는 decodeURIComponent 해서 비교해야 한다.
export const passwordHeaders = (studyId) => {
  const pw = getStudyPassword(studyId)
  return pw ? { 'x-study-password': encodeURIComponent(pw) } : {}
}

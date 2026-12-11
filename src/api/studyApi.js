import axiosInstance from './axiosInstance'

// 스터디 API
// - 각 함수는 response.data(서버가 보낸 JSON)만 반환한다.
// - signal : 요청 취소용 (hooks의 AbortController)

// 목록 조회 : GET /studies?offset=0&limit=6&sort=recent&keyword=토익 (홈 - 박성식)
// - 랜딩(정지나)도 getStudies({ sort: 'points_desc', limit: 3 })로 재사용할 수 있다.
export async function getStudies(params, signal) {
  const response = await axiosInstance.get('/studies', { params, signal })
  return response.data // { studies, totalCount, hasMore }
}

// 상세 조회 : GET /studies/:id
// - 백엔드는 스터디 상세(이재준) 담당. 홈은 "최근 조회한 스터디"에서 이 함수를 쓴다.
// - 스터디 생성·수정·삭제(이휘영, 이재준) 함수도 이 파일에 이어서 추가한다.
export async function getStudy(studyId, signal) {
  const response = await axiosInstance.get(`/studies/${studyId}`, { signal })
  return response.data
}

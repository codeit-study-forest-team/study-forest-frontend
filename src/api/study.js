// import axiosInstance from './axiosInstance'

/*
 * 스터디 정보 (GET /studies/:studyId)
 * 스터디 상세 담당이 만들 API라서, 응답 형태는 그쪽과 맞춰야 한다.
 * 화면 제목은 `${nickname}의 ${name}` 형태로 보여준다.
 */
const MOCK_STUDY = {
  id: 1,
  nickname: '연우',
  name: '개발공장',
  points: 310,
}

// 백엔드 API가 준비되면 교체
export const getStudy = (studyId) => Promise.resolve({ ...MOCK_STUDY, id: Number(studyId) })

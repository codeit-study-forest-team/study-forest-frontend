// import axiosInstance from './axiosInstance'

/*
 * 집중 완료 기록 (POST /studies/:studyId/focus)
 * 요청: { plannedSeconds } 설정했던 집중 시간(초). ERD focus_sessions.planned_seconds와 같은 단위
 * 응답: { earnedPoints, totalPoints } 이번에 받은 포인트, 적립 후 총 포인트
 *
 * 포인트 규칙: 기본 3포인트 + 설정한 시간 10분당 1포인트 (예: 25분 → 3 + 2 = 5)
 * 실제 계산은 백엔드에서 한다. (프론트에서 계산하면 조작할 수 있으니까)
 * 아래 목업은 화면 확인용으로 같은 규칙을 흉내만 낸다.
 */
const BASE_POINTS = 3
let mockTotalPoints = 310

// 백엔드 API가 준비되면 교체
export const postFocus = (studyId, { plannedSeconds }) => {
  const earnedPoints = BASE_POINTS + Math.floor(plannedSeconds / 60 / 10)
  mockTotalPoints += earnedPoints
  return Promise.resolve({ earnedPoints, totalPoints: mockTotalPoints })
}

/*
 * 스터디 정보 목업 (GET /studies/:studyId)
 * 스터디 상세 API(이재준)가 백엔드에 생기면 이 함수를 지우고,
 * FocusPage에서 api/study.js의 getStudy를 import하도록 바꾼다.
 * 화면 제목은 `${nickname}의 ${name}` 형태로 보여준다.
 */
const MOCK_STUDY = {
  id: 1,
  nickname: '연우',
  name: '개발공장',
  points: 310,
}

export const getStudy = (studyId) => Promise.resolve({ ...MOCK_STUDY, id: Number(studyId) })

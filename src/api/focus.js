// import axiosInstance from './axiosInstance'

/*
 * 집중 완료 기록 (POST /studies/:studyId/focus)
 * 요청: { minutes } 설정했던 집중 시간(분)
 * 응답: { earnedPoints, totalPoints } 이번에 받은 포인트, 적립 후 총 포인트
 * 포인트 계산 규칙은 백엔드에서 정한다. (프론트에서 계산하면 조작할 수 있으니까)
 */
const MOCK_EARNED_POINTS = 50
let mockTotalPoints = 310

// 백엔드 API가 준비되면 교체
export const postFocus = () => {
  mockTotalPoints += MOCK_EARNED_POINTS
  return Promise.resolve({ earnedPoints: MOCK_EARNED_POINTS, totalPoints: mockTotalPoints })
}

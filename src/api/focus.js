import axiosInstance from './axiosInstance'

/*
 * 집중 완료 기록 (POST /studies/:studyId/focus)
 * 요청: { plannedSeconds } 설정했던 집중 시간(초, 1 ~ 5999 정수)
 * 응답: { earnedPoints, totalPoints } 이번에 받은 포인트, 적립 후 총 포인트
 * 포인트 계산은 백엔드에서 한다 (기본 3포인트 + 설정한 시간 10분당 1포인트)
 */
export async function postFocus(studyId, { plannedSeconds }) {
  const { data } = await axiosInstance.post(`/studies/${studyId}/focus`, { plannedSeconds })
  return data
}

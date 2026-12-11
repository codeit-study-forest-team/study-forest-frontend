import axiosInstance from './axiosInstance'
import { getStudyStats } from './stats'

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

/*
 * 집중 페이지용 스터디 정보 (임시)
 * 스터디 상세 API(GET /studies/:id)가 아직 없어서 통계 API(GET /studies/:id/stats)에서
 * 이름과 총 포인트만 꺼내 쓴다. 통계 API에는 닉네임이 없어서 nickname은 빠진다.
 * 상세 API가 생기면 이 함수를 지우고, FocusPage에서 api/study.js의 getStudy를 import한다.
 */
export async function getFocusStudy(studyId, signal) {
  const { study, summary } = await getStudyStats(studyId, undefined, signal)
  return { id: study.id, name: study.name, points: summary.totalPoints }
}

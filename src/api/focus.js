import axiosInstance from './axiosInstance'

// 백엔드가 포인트를 계산하고 focus_sessions와 studies.points를 함께 갱신한다.
export async function postFocus(studyId, { plannedSeconds }) {
  const { data } = await axiosInstance.post(
    `/studies/${encodeURIComponent(studyId)}/focus`,
    { plannedSeconds },
  )
  return data
}

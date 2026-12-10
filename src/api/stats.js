import axiosInstance from './axiosInstance'

export async function getStudyStats(studyId, date, signal) {
  const { data } = await axiosInstance.get(`/studies/${encodeURIComponent(studyId)}/stats`, {
    params: { date },
    signal,
  })
  return data
}

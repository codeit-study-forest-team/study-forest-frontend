import axiosInstance from './axiosInstance'
import { passwordHeaders } from '../utils/studyPassword'

export async function getStudyStats(studyId, date, signal) {
  const { data } = await axiosInstance.get(`/studies/${encodeURIComponent(studyId)}/stats`, {
    params: { date },
    headers: passwordHeaders(studyId),
    signal,
  })
  return data
}

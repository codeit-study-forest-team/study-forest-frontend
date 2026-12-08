import axiosInstance from "./axiosInstance";

export async function createStudy(study) {
  const { data } = await axiosInstance.post("/studies", study);
  return data;
}

export async function getStudy(studyId, signal) {
  const { data } = await axiosInstance.get(`/studies/${studyId}`, { signal });
  return data;
}

export async function updateStudy(studyId, changes) {
  const { data } = await axiosInstance.patch(`/studies/${studyId}`, changes);
  return data;
}

export async function verifyStudyPassword(studyId, password) {
  const { data } = await axiosInstance.post(
    `/studies/${studyId}/verify-password`,
    { password },
  );
  return data;
}

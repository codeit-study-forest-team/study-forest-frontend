// 경로는 여기서만 정의한다. 실제 이동은 generatePath(ROUTES.STUDY_DETAIL, { studyId: 1 }) 처럼 쓴다.
export const ROUTES = {
  LANDING: '/',
  HOME: '/studies',
  STUDY_NEW: '/studies/new',
  STUDY_EDIT: '/studies/:studyId/edit',
  STUDY_DETAIL: '/studies/:studyId',
  HABIT: '/studies/:studyId/habits',
  FOCUS: '/studies/:studyId/focus',
  STATS: '/studies/:studyId/stats',
  LOGIN: '/login',
  SIGNUP: '/signup',
}

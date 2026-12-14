import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import useStudyDetail from '../hooks/useStudyDetail.js'
import { addEmoji, deleteStudy } from '../api/studyDetailApi.js'
import { addRecentStudy, removeRecentStudy } from '../utils/recentStudies.js'
import { clearStudyPassword, getStudyPassword, saveStudyPassword } from '../utils/studyPassword.js'
import ReactionBar from '../components/study/ReactionBar.jsx'
import StudyNav from '../components/study/StudyNav.jsx'
import PointBadge from '../components/study/PointBadge.jsx'
import PasswordModal from '../components/study/PasswordModal.jsx'
import HabitTable from '../components/habit/HabitTable.jsx'
import Loading from '../components/common/Loading.jsx'
import { useToast } from '../components/common/Toast.jsx'
import { ROUTES } from '../constants/routes.js'

// ROUTES.STUDY_EDIT 처럼 ":studyId" 자리표시자가 들어 있는 주소에 id를 채운다 (자리표시자 이름이 달라도 동작)
const fill = (pattern, id) => pattern.replace(/:[^/]+/, String(id))

export default function StudyDetailPage() {
  const params = useParams()
  const studyId = params.studyId ?? params.id // 라우트의 파라미터 이름이 studyId 또는 id 어느 쪽이어도 동작
  const navigate = useNavigate()
  const toast = useToast()
  const { study, loading, error, refresh } = useStudyDetail(studyId)
  const [modal, setModal] = useState(null)

  // 조회에 성공한 스터디만 홈의 '최근 조회한 스터디'에 저장한다
  useEffect(() => {
    if (study) addRecentStudy(studyId)
  }, [study, studyId])

  if (loading) return <Loading />
  if (error || !study)
    return (
      <p className="py-20 text-center text-sm text-muted">
        {error ?? '스터디를 찾을 수 없습니다.'}
      </p>
    )

  const destination = {
    stats: fill(ROUTES.STATS, studyId),
    edit: fill(ROUTES.STUDY_EDIT, studyId),
    habit: fill(ROUTES.HABIT, studyId),
    focus: fill(ROUTES.FOCUS, studyId),
  }

  // 변경 API 실행 후 최신 상태를 다시 불러온다 (응답 형태에 의존하지 않음)
  const run = async (fn) => {
    try {
      await fn()
      await refresh()
    } catch (e) {
      toast(e.message)
    }
  }

  // 습관·집중만 이전 확인을 재사용한다. 상세에서 통계를 열 때는 다시 확인한다.
  const openProtected = (mode) => {
    if ((mode === 'habit' || mode === 'focus') && getStudyPassword(studyId))
      return navigate(destination[mode])
    setModal(mode)
  }

  const onVerified = async (password) => {
    saveStudyPassword(studyId, password) // 이후 페이지(습관·집중·수정)에서 sessionStorage로 꺼내 쓴다
    if (modal === 'delete') {
      try {
        await deleteStudy(studyId, password)
        clearStudyPassword(studyId)
        removeRecentStudy(studyId)
        toast('스터디가 삭제되었습니다.', 'success')
        navigate(ROUTES.HOME)
      } catch (e) {
        toast(e.message)
      }
      return
    }
    navigate(destination[modal])
  }

  const share = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {})
    toast('스터디 링크가 클립보드에 복사되었습니다.', 'success')
  }

  return (
    <>
      <div className="mb-4.5 flex flex-wrap items-center justify-between gap-3">
        <ReactionBar
          reactions={study.emojis}
          onAdd={(emoji) => run(() => addEmoji(studyId, emoji))}
        />
        <div className="flex items-center gap-2.5 text-[13px] text-muted">
          <button
            onClick={share}
            className="cursor-pointer font-medium text-forest-text hover:underline"
          >
            공유하기
          </button>
          |
          <button
            onClick={() => openProtected('edit')}
            className="cursor-pointer font-medium text-forest-text hover:underline"
          >
            수정하기
          </button>
          |
          <button
            onClick={() => openProtected('delete')}
            className="cursor-pointer hover:text-ink-sub hover:underline"
          >
            스터디 삭제하기
          </button>
        </div>
      </div>

      <StudyNav
        title={study.name}
        links={[
          ['오늘의 습관', () => openProtected('habit')],
          ['오늘의 집중', () => openProtected('focus')],
        ]}
      />

      <p className="mb-1 text-xs text-muted">소개</p>
      <p className="mb-4.5 text-[15px] text-ink-sub">{study.description}</p>
      <p className="mb-1 text-xs text-muted">현재까지 획득한 포인트</p>
      <div className="mb-6 flex items-center gap-3">
        <PointBadge points={study.points} />
        <button
          type="button"
          onClick={() => openProtected('stats')}
          className="cursor-pointer text-[13px] text-forest-text hover:underline"
        >
          통계 보기
        </button>
      </div>

      {/* 보기 전용: 체크는 "오늘의 습관" 페이지에서만 한다. onToggleToday 를 넘기지 않는다. */}
      <HabitTable habits={study.habits} today={study.today} />

      <PasswordModal
        open={!!modal}
        mode={modal}
        title={study.name}
        studyId={studyId}
        onClose={() => setModal(null)}
        onVerified={onVerified}
      />
    </>
  )
}

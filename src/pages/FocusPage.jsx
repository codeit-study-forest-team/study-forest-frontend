import { useEffect, useState } from 'react'
import axios from 'axios'
import { generatePath, Link, useParams } from 'react-router-dom'
import { ROUTES } from '../constants/routes'
// getFocusStudy는 통계 API로 이름·포인트만 가져오는 임시 함수. 상세 API가 생기면 '../api/study'의 getStudy로 바꾼다
import { getFocusStudy, postFocus } from '../api/focus'
import FocusTimer from '../components/focus/FocusTimer'
import Toast from '../components/common/Toast'
import icArrowRight from '../assets/images/ic_arrow_right.svg'
import icPoint from '../assets/images/ic_point.svg'

const TOAST_DURATION = 1500

// 버튼 공통 스타일
const styleButton =
  'flex h-10 items-center gap-1 rounded-[15px] border border-line bg-white pr-1.5 pl-2.5 text-base font-medium whitespace-nowrap text-text-sub md:h-12 md:pr-4 md:pl-6'

export default function FocusPage() {
  const { studyId } = useParams()
  const [study, setStudy] = useState(null)
  const [error, setError] = useState(null)
  const [toast, setToast] = useState(null) // { type, message }

  useEffect(() => {
    const controller = new AbortController()

    const fetchStudy = async () => {
      try {
        const data = await getFocusStudy(studyId, controller.signal)
        setStudy(data)
      } catch (err) {
        if (axios.isCancel(err)) return
        setError(err)
      }
    }

    fetchStudy()
    return () => controller.abort()
  }, [studyId])

  useEffect(() => {
    if (!toast) return
    const timeoutId = setTimeout(() => setToast(null), TOAST_DURATION)
    return () => clearTimeout(timeoutId)
  }, [toast])

  const handlePause = () => {
    setToast({ type: 'warning', message: '🚨 집중이 중단되었습니다.' })
  }

  const handleComplete = async (plannedSeconds) => {
    try {
      const { earnedPoints, totalPoints } = await postFocus(studyId, { plannedSeconds })
      setStudy((prev) => ({ ...prev, points: totalPoints }))
      setToast({ type: 'point', message: `🎉 ${earnedPoints}포인트를 획득했습니다!` })
    } catch (err) {
      setToast({ type: 'warning', message: `🚨 ${err.message}` })
    }
  }

  if (error) return <p className="pt-10 text-center text-text-sub">{error.message}</p>
  if (!study) return null

  return (
    <div className="pt-5 md:pt-4 lg:pt-10">
      <section className="flex flex-col gap-6 rounded-[20px] bg-white p-4 md:gap-10 md:p-6 lg:gap-6 lg:p-10">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <h1 className="text-2xl font-extrabold md:text-[32px]">
              {/* 상세 API가 생기기 전까지는 닉네임이 없어서 스터디 이름만 보여준다 */}
              {study.nickname ? `${study.nickname}의 ${study.name}` : study.name}
            </h1>
            <nav className="flex gap-2 md:gap-4">
              <Link to={generatePath(ROUTES.HABIT, { studyId })} className={styleButton}>
                오늘의 습관
                <img src={icArrowRight} alt="" className="size-6" />
              </Link>
              <Link to={ROUTES.HOME} className={styleButton}>
                홈
                <img src={icArrowRight} alt="" className="size-6" />
              </Link>
            </nav>
          </div>

          <div className="flex flex-col items-start gap-2">
            <p className="text-base text-text-sub md:text-lg">현재까지 획득한 포인트</p>
            <span className="flex items-center gap-1 rounded-full border border-black/10 bg-white/30 px-3 py-1.5 text-base font-medium">
              <img src={icPoint} alt="" className="size-[19px]" />
              {study.points}P 획득
            </span>
          </div>
        </div>

        <FocusTimer onPause={handlePause} onComplete={handleComplete} />
      </section>

      {toast && <Toast type={toast.type} message={toast.message} />}
    </div>
  )
}

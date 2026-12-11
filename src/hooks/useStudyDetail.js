import { useCallback, useEffect, useState } from 'react'
import { getStudyDetail } from '../api/studyDetailApi.js'

// 스터디 상세 1건 조회.
// - 변경 후에는 refresh()로 다시 불러온다.
// - 다른 탭(오늘의 습관 등)에서 체크하고 돌아오면 자동으로 최신 상태를 다시 불러온다.
export default function useStudyDetail(studyId) {
  const [study, setStudy] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    try {
      setStudy(await getStudyDetail(studyId))
      setError(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [studyId])

  useEffect(() => {
    refresh()
  }, [refresh]) // 페이지에 들어올 때마다 새로 조회

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    window.addEventListener('focus', onVisible)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('focus', onVisible)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh])

  return { study, loading, error, refresh }
}

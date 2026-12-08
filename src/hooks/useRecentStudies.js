import { useEffect, useState } from 'react'
import { getStudy } from '../api/studyApi'
import { getRecentStudyIds, removeRecentStudy } from '../utils/recentStudies'

// useRecentStudies
// - LocalStorage의 최근 조회 id로 스터디를 하나씩 조회한다. (S-01)
// - 삭제된 스터디(404)는 LocalStorage에서도 지우고 목록에서 뺀다.
// - GET /studies/:id 는 스터디 상세(이재준) 담당 API
export default function useRecentStudies() {
  const [studies, setStudies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchRecentStudies() {
      const ids = getRecentStudyIds()
      // allSettled : 하나가 실패해도 나머지 결과는 받는다
      const results = await Promise.allSettled(ids.map((id) => getStudy(id, controller.signal)))
      if (controller.signal.aborted) return

      results.forEach((result, index) => {
        if (result.status === 'rejected' && result.reason.response?.status === 404) {
          removeRecentStudy(ids[index])
        }
      })
      setStudies(results.filter((result) => result.status === 'fulfilled').map((r) => r.value))
      setLoading(false)
    }
    fetchRecentStudies()

    return () => controller.abort()
  }, [])

  return { studies, loading }
}

import { useEffect, useState } from 'react'
import axios from 'axios'
import { getStudies } from '../api/studyApi'

// useStudies
// - 스터디 목록 조회 로직(state + useEffect)을 hook으로 분리한다.
//   ex) const { studies, hasMore, loading, error } = useStudies({ keyword, sort, offset, limit: 6 })
// - offset이 0이면 목록을 새로 채우고, 0보다 크면(더보기) 기존 목록 뒤에 이어 붙인다.
// - AbortController : 검색어·정렬이 바뀌면 이전 요청을 취소한다.
//   -> 늦게 도착한 이전 응답이 화면을 덮어쓰는 문제 해결
export default function useStudies({ keyword = '', sort = 'recent', offset = 0, limit = 6 }) {
  const [studies, setStudies] = useState([])
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchStudies() {
      setLoading(true)
      setError(null)
      try {
        // 빈 검색어는 undefined로 보내면 axios가 쿼리에서 뺀다
        const data = await getStudies(
          { offset, limit, sort, keyword: keyword || undefined },
          controller.signal,
        )
        setStudies((prev) => (offset === 0 ? data.studies : [...prev, ...data.studies]))
        setHasMore(data.hasMore)
      } catch (e) {
        if (axios.isCancel(e)) return // 취소된 요청은 무시
        setError(e.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    fetchStudies()

    // cleanup : 다음 요청 전에 이전 요청 취소
    return () => controller.abort()
  }, [keyword, sort, offset, limit])

  return { studies, hasMore, loading, error }
}

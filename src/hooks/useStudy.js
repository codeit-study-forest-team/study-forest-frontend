import { useEffect, useState } from 'react'
import axios from 'axios'
import { getStudyStats } from '../api/stats'

export default function useStudy(studyId) {
  const ready = studyId != null && String(studyId).trim() !== ''
  const [result, setResult] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    if (!ready) return
    const controller = new AbortController()
    let active = true

    async function loadStudy() {
      try {
        const { study } = await getStudyStats(studyId, undefined, controller.signal)
        if (typeof study?.name !== 'string' || !study.name.trim()) {
          throw new Error('스터디 응답의 name 값을 확인해 주세요.')
        }
        if (active && !controller.signal.aborted) {
          setResult({ studyId, retryCount, study: { id: study.id, name: study.name }, error: '' })
        }
      } catch (error) {
        if (active && !controller.signal.aborted && !axios.isCancel(error)) {
          setResult({
            studyId,
            retryCount,
            study: null,
            error: error.message || '스터디명을 불러오지 못했어요.',
          })
        }
      }
    }

    void loadStudy()
    return () => {
      active = false
      controller.abort()
    }
  }, [studyId, ready, retryCount])

  // 다른 스터디나 이전 재시도의 결과는 현재 제목으로 표시하지 않습니다.
  const current =
    result && result.studyId === studyId && result.retryCount === retryCount ? result : null
  return {
    study: current?.study ?? null,
    loading: ready && !current,
    error: current?.error ?? '',
    retry: () => setRetryCount((count) => count + 1),
  }
}

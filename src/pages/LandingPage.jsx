import { useEffect, useState } from 'react'
import { getHealth } from '../api/health'

export default function LandingPage() {
  const [server, setServer] = useState('서버 확인 중...')

  // 배포 연결 확인용 (Netlify → Render, CORS, VITE_API_URL). 랜딩 작업할 때 지워도 된다.
  useEffect(() => {
    getHealth()
      .then((data) => setServer(`서버 연결 OK (DB: ${data.db})`))
      .catch((error) => setServer(`서버 연결 실패: ${error.message}`))
  }, [])

  return (
    <>
      <h1 className="text-3xl font-extrabold">랜딩</h1>
      <p className="mt-4 text-sm text-text-sub">{server}</p>
    </>
  )
}

import { useParams } from 'react-router-dom'

// studyId가 있으면 수정, 없으면 만들기
export default function StudyFormPage() {
  const { studyId } = useParams()
  return <h1 className="text-3xl font-extrabold">{studyId ? '스터디 수정' : '스터디 만들기'}</h1>
}

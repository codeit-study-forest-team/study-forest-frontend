import useRecentStudies from '../../../hooks/useRecentStudies'
import StudyCard from '../../../components/study/StudyCard'

// 최근 조회한 스터디 (S-01)
// - 스터디 상세(이재준)에서 addRecentStudy(studyId)로 저장한 id를 읽어서 보여준다.
// - PC는 3개 한 줄, 태블릿·모바일은 가로 스크롤
export default function RecentStudiesSection() {
  const { studies, loading } = useRecentStudies()

  return (
    <section className="rounded-[20px] bg-white p-4 md:p-6 lg:p-10">
      <h2 className="text-base font-bold md:text-2xl">최근 조회한 스터디</h2>

      {!loading && studies.length === 0 ? (
        <p className="py-14 text-center text-sm text-text-sub md:text-base">
          아직 조회한 스터디가 없어요
        </p>
      ) : (
        <ul className="mt-4 flex gap-4 overflow-x-auto md:mt-5 md:gap-6 lg:mt-8 lg:grid lg:grid-cols-3 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          {studies.map((study) => (
            <li key={study.id} className="w-[240px] shrink-0 md:w-[358px] lg:w-auto">
              <StudyCard study={study} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

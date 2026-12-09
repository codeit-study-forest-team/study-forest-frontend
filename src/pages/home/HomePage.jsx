import RecentStudiesSection from './components/RecentStudiesSection'
import StudyListSection from './components/StudyListSection'

// 홈 : /studies (박성식)
// - 최근 조회한 스터디 -> 스터디 둘러보기
// - 섹션마다 필요한 데이터를 각자 조회한다. (홈 페이지는 조합만)
export default function HomePage() {
  return (
    <div className="flex flex-col gap-4 md:gap-6 lg:gap-10">
      <RecentStudiesSection />
      <StudyListSection />
    </div>
  )
}

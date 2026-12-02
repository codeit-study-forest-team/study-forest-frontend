import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import logo from '../../assets/images/logo.png'

// 모든 페이지 공통 헤더 (Layout에서 사용). 수정하면 모든 페이지에 적용되니 디스코드에 먼저 알린다.
// - 피그마 PC 기준 헤더 내용 폭 1480px, 본문 폭 1200px
export default function Header() {
  return (
    <header className="mx-auto flex max-w-[1528px] items-center justify-between px-4 pt-6 pb-10 md:px-6 md:pt-5">
      <Link to={ROUTES.LANDING}>
        <img src={logo} alt="공부의 숲" className="h-[35px] w-auto md:h-[60px]" />
      </Link>
      <Link
        to={ROUTES.STUDY_NEW}
        className="flex h-[35px] w-[106px] items-center justify-center rounded-[10px] bg-green text-xs font-bold text-white md:h-[58px] md:w-[160px] md:rounded-[15px] md:text-base lg:w-[252px]"
      >
        스터디 만들기
      </Link>
    </header>
  )
}

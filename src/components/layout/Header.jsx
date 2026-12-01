import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'

export default function Header() {
  return (
    <header className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-6 md:px-6">
      <Link to={ROUTES.LANDING} className="text-2xl font-extrabold text-green-dark">
        공부의 숲
      </Link>
      <nav className="flex items-center gap-3">
        <Link to={ROUTES.LOGIN} className="text-text-sub">
          로그인
        </Link>
        <Link to={ROUTES.STUDY_NEW} className="rounded-full bg-green px-6 py-2.5 font-bold text-white">
          스터디 만들기
        </Link>
      </nav>
    </header>
  )
}

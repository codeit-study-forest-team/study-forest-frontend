import { Link } from 'react-router-dom'
import createStudyButton from '../../assets/btn_CTA.png'
import logo from '../../assets/img_logo.png'
import { ROUTES } from '../../constants/routes'

export default function Header() {
  return (
    <header className="mx-auto flex max-w-[1528px] items-center justify-between px-4 py-6 md:px-6 lg:py-[22px]">
      <Link
        to={ROUTES.LANDING}
        className="inline-flex shrink-0 rounded-xl focus-visible:outline-2 focus-visible:outline-green-dark"
      >
        <img
          src={logo}
          alt="공부의 숲"
          width={182}
          height={60}
          className="h-12 w-auto md:h-14 lg:h-[60px]"
        />
      </Link>
      <Link
        to={ROUTES.STUDY_NEW}
        className="ml-3 min-w-0 rounded-xl focus-visible:outline-2 focus-visible:outline-green-dark"
      >
        <img
          src={createStudyButton}
          alt="스터디 만들기"
          width={252}
          height={57}
          className="block h-auto w-36 md:w-[180px] lg:w-[252px]"
        />
      </Link>
    </header>
  )
}

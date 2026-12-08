import { Link } from 'react-router-dom'
import logo from '../../assets/images/img_logo.png'
import logo2x from '../../assets/images/img_logo@2x.png'
import logo3x from '../../assets/images/img_logo@3x.png'
import { ROUTES } from '../../constants/routes'

export default function Header() {
  return (
    <header>
      <div className="mx-auto flex min-h-22 max-w-[1200px] items-center justify-between gap-2 px-5 md:min-h-25 md:px-8">
        <Link to={ROUTES.LANDING} className="flex min-h-11 shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-dark">
          <img
            src={logo}
            srcSet={`${logo} 1x, ${logo2x} 2x, ${logo3x} 3x`}
            alt="공부의 숲"
            width={878}
            height={290}
            className="h-auto w-28 object-contain sm:w-38 md:w-44"
          />
        </Link>
      </div>
    </header>
  )
}

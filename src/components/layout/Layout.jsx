import { Outlet, useMatch } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import Footer from './Footer'
import Header from './Header'

export default function Layout() {
  // 랜딩 페이지('/')에서만 Footer 노출
  const isLanding = useMatch(ROUTES.LANDING);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-300 px-4 pb-16 md:px-6 [&:has(>[data-study-stats])]:max-w-[1920px] [&:has(>[data-study-stats])]:pt-5 [&:has(>[data-study-stats])]:pb-[100px] lg:[&:has(>[data-study-stats])]:pt-9">
        <Outlet />
      </main>
      {isLanding && <Footer />}
    </div>
  )
}

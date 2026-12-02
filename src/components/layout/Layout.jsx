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
      <main className="mx-auto max-w-[1200px] px-4 pb-16 md:px-6">
        <Outlet />
      </main>
      {isLanding && <Footer />}
    </div>
  )
}

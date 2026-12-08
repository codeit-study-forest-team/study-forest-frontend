import { Outlet } from 'react-router-dom'
import Header from './Header'

export default function Layout() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-[1200px] px-4 pb-16 md:px-6 [&:has(>[data-study-stats])]:max-w-[1920px] [&:has(>[data-study-stats])]:pt-5 [&:has(>[data-study-stats])]:pb-[100px] lg:[&:has(>[data-study-stats])]:pt-9">
        <Outlet />
      </main>
    </div>
  )
}

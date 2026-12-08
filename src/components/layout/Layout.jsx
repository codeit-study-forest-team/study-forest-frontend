import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'

export default function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 pb-14 md:px-8 md:pb-20">
        <Outlet />
      </main>
      {/* <Footer /> */}
    </div>
  )
}

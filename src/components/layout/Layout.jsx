import { Outlet } from 'react-router-dom'
import Header from './Header'

export default function Layout() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-300 px-4 pb-16 md:px-6">
        <Outlet />
      </main>
    </div>
  )
}

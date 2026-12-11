import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/layout/Layout'
import { ROUTES } from './constants/routes'
import FocusPage from './pages/FocusPage'
import HabitPage from './pages/HabitPage'
import HomePage from './pages/home/HomePage'
import LandingPage from './pages/LandingPage'
import StudyDetailPage from './pages/StudyDetailPage'
import StudyFormPage from './pages/StudyFormPage'
import StudyStatsPage from './pages/StudyStatsPage'
import { ToastProvider } from './components/common/Toast'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: ROUTES.LANDING, element: <LandingPage /> },
      { path: ROUTES.HOME, element: <HomePage /> },
      { path: ROUTES.STUDY_NEW, element: <StudyFormPage /> },
      { path: ROUTES.STUDY_EDIT, element: <StudyFormPage /> },
      { path: ROUTES.STUDY_DETAIL, element: <StudyDetailPage /> },
      { path: ROUTES.HABIT, element: <HabitPage /> },
      { path: ROUTES.FOCUS, element: <FocusPage /> },
      { path: ROUTES.STATS, element: <StudyStatsPage /> },
    ],
  },
])

export default function App() {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  )
}

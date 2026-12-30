import { Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './context/AppContext'
import { nav } from './config/nav'

// Layout
import DashboardLayout from './layouts/DashboardLayout'

// Authentication
import Auth from './pages/Auth'

// Role-based dashboards
import StudentDashboard from './pages/dashboards/StudentDashboard'
import LecturerDashboard from './pages/dashboards/LecturerDashboard'
import AdminDashboard from './pages/dashboards/AdminDashboard'

// Other pages
import Requests from './pages/Requests'
import Notifications from './pages/Notifications'
import Resource from './pages/Resource'
import Grades from './pages/Grades'
import ApplicantPortal from './pages/ApplicantPortal'
import Admissions from './pages/Admissions'

export default function App() {
  const { user, ready } = useApp()

  // Wait for authentication state
  if (!ready) {
    return <p className="p-6">Loading...</p>
  }

  // Show login page if user is not authenticated
  if (!user) {
    return <Auth />
  }

  // Select dashboard according to user role
  const dashboards = {
    student: <StudentDashboard />,
    lecturer: <LecturerDashboard />,
    admin: <AdminDashboard />,
    management: <StudentDashboard />,
    applicant: <ApplicantPortal />
  }

  // Special pages
  const special = {
    '/': dashboards[user.role],
    '/requests': <Requests />,
    '/notifications': <Notifications />,
    '/grades': <Grades />,
    '/admissions': <Admissions />
  }

  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        {nav
          .filter(item => item.roles.includes(user.role))
          .map(({ path }) => (
            <Route
              key={path}
              path={path}
              element={
                special[path] || (
                  <Resource
                    key={path}
                    name={path.slice(1)}
                  />
                )
              }
            />
          ))}

        {/* Redirect unknown routes to dashboard */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Route>
    </Routes>
  )
}

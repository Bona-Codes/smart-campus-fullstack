
import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import { useApp } from '../context/AppContext'
import { nav } from '../config/nav'

export default function DashboardLayout() {
  const { role } = useApp()
  const { pathname } = useLocation()

  const [open, setOpen] = useState(false)
  const [small, setSmall] = useState(false)

  // Applicants get a simple admission portal layout.
  if (role === 'applicant') {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="mx-auto flex max-w-6xl items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2 text-white">
              <span className="font-bold">U</span>
            </div>
            <div>
              <h1 className="font-bold text-slate-900">
                University Admission Portal
              </h1>
              <p className="text-xs text-slate-500">
                Your admission journey starts here
              </p>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl space-y-5 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    )
  }

  const items = nav.filter(n => n.roles.includes(role))

  return (
    <div className="flex min-h-screen">
      <Sidebar
        items={items}
        open={open}
        small={small}
        onClose={() => setOpen(false)}
      />

      {open && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-10 bg-black/50 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="min-w-0 flex-1">
        <Topbar
          items={items}
          onOpen={() => setOpen(true)}
          onCollapse={() => setSmall(!small)}
        />

        <main className="mx-auto max-w-6xl space-y-5 p-4 md:p-8">
          <p className="text-sm text-slate-500">
            Home / {pathname.slice(1) || 'dashboard'}
          </p>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

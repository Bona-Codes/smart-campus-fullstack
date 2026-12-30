
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Menu,
  Bell,
  Moon,
  Sun,
  PanelLeft,
  Search,
  ChevronDown,
  LogOut
} from 'lucide-react'
import { useApp } from '../../context/AppContext'

export default function Topbar({ items, onOpen, onCollapse }) {
  const { user, logout, dark, setDark } = useApp()
  const go = useNavigate()

  const [menu, setMenu] = useState(false)
  const [q, setQ] = useState('')

  const found = items.filter(n =>
    q && n.label.toLowerCase().includes(q.toLowerCase())
  )

  return (
    <header className="sticky top-0 z-10 flex h-[72px] items-center gap-3 border-b border-slate-200 bg-white px-4 transition-colors duration-200 dark:border-slate-700 dark:bg-slate-950 md:px-6">

      {/* Sidebar controls */}
      <button
        aria-label="Open menu"
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
        onClick={() => onOpen()}
      >
        <Menu size={22} />
      </button>

      <button
        aria-label="Collapse sidebar"
        className="hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:block"
        onClick={() => onCollapse()}
      >
        <PanelLeft size={21} />
      </button>

      {/* Search */}
      <div className="relative ml-1 max-w-md flex-1">
        <Search
          size={19}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
        />

        <input
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-800 dark:focus:ring-blue-500/10"
          placeholder="Search pages..."
          value={q}
          onChange={e => setQ(e.target.value)}
        />

        {found.length > 0 && (
          <div className="absolute top-full z-20 mt-2 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-800">
            {found.map(n => (
              <button
                key={n.path}
                className="block w-full rounded-lg p-3 text-left text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-blue-300"
                onClick={() => {
                  go(n.path)
                  setQ('')
                }}
              >
                {n.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right controls */}
      <div className="ml-auto flex items-center gap-2">

        <button
          aria-label="Change theme"
          className="rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          onClick={() => setDark(!dark)}
        >
          {dark ? <Sun size={21} /> : <Moon size={21} />}
        </button>

        <button
          aria-label="Notifications"
          className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          onClick={() => go('/notifications')}
        >
          <Bell size={21} />
        </button>

        {/* Profile menu */}
        <div className="relative ml-1">
          <button
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            onClick={() => setMenu(!menu)}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold uppercase text-white">
              {user.name[0]}
            </span>

            <span className="hidden text-left sm:block">
              <span className="block text-sm font-semibold text-slate-800 dark:text-white">
                {user.name}
              </span>
              <span className="block text-xs capitalize text-slate-500 dark:text-slate-400">
                {user.role}
              </span>
            </span>

            <ChevronDown size={16} className="hidden text-slate-400 dark:text-slate-500 sm:block" />
          </button>

          {menu && (
            <div className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-800">
              <div className="border-b border-slate-100 px-3 py-3 dark:border-slate-700">
                <p className="font-semibold text-slate-800 dark:text-white">
                  {user.name}
                </p>
                <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                  {user.role}
                </p>
              </div>

              <button
                className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                onClick={logout}
              >
                <LogOut size={17} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

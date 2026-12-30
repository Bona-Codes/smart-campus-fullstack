
import { NavLink } from 'react-router-dom'
import { GraduationCap, Sparkles } from 'lucide-react'

export default function Sidebar({ items, open, small, onClose }) {
  return (
    <aside
      className={`
        ${open ? 'block' : 'hidden'}
        fixed inset-y-0 left-0 z-20
        flex flex-col overflow-y-auto
        border-r border-slate-200 bg-white
        px-3 py-5 text-slate-700 shadow-sm
        transition-colors duration-200
        dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200
        md:sticky md:top-0 md:block md:h-screen
        ${small ? 'w-20' : 'w-64'}
      `}
    >
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-blue-950">
          <GraduationCap size={25} />
        </div>

        {!small && (
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Smart Campus
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Student Portal
            </p>
          </div>
        )}
      </div>

      {/* Navigation heading */}
      {!small && (
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Main Menu
        </p>
      )}

      {/* Navigation links */}
      <nav className="flex-1 space-y-1">
        {items.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end
            title={small ? label : undefined}
            onClick={onClose}
            className={({ isActive }) => `
              group flex items-center gap-3 rounded-xl px-3 py-3
              text-sm font-medium transition-all duration-200
              ${isActive
                ? 'bg-blue-50 text-blue-700 shadow-sm dark:bg-blue-500/15 dark:text-blue-300'
                : 'text-slate-600 hover:bg-slate-50 hover:text-blue-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-300'
              }
              ${small ? 'justify-center' : ''}
            `}
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={20}
                  className={
                    isActive
                      ? 'shrink-0 text-blue-600 dark:text-blue-400'
                      : 'shrink-0 text-slate-400 group-hover:text-blue-600 dark:text-slate-500 dark:group-hover:text-blue-400'
                  }
                />

                {!small && <span>{label}</span>}

                {!small && isActive && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      {!small && (
        <div className="mt-8 rounded-2xl bg-blue-50 p-4 dark:border dark:border-blue-400/10 dark:bg-blue-500/10">
          <div className="mb-2 flex items-center gap-2 text-blue-700 dark:text-blue-300">
            <Sparkles size={17} />
            <span className="text-sm font-semibold">
              Campus Connect
            </span>
          </div>

          <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
            Stay connected with your university services and updates.
          </p>
        </div>
      )}
    </aside>
  )
}

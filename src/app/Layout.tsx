import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Radio, Settings, Archive, Brain } from 'lucide-react'
import { motion } from 'framer-motion'

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/live', icon: Radio, label: 'Live' },
  { to: '/context', icon: Brain, label: 'Kontext' },
  { to: '/sessions', icon: Archive, label: 'Sessions' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function Layout() {
  return (
    <div className="flex flex-col h-screen bg-bg-base text-text-primary overflow-hidden">
      {/* Top bar (mobile) / sidebar (desktop) */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar (desktop) */}
        <nav className="hidden lg:flex flex-col w-16 xl:w-56 bg-bg-surface border-r border-bg-border shrink-0">
          {/* Logo */}
          <div className="px-4 py-5 border-b border-bg-border">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <span className="text-primary font-bold text-sm">TL</span>
              </div>
              <span className="hidden xl:block text-sm font-semibold text-text-primary">TruthLens</span>
            </div>
          </div>

          {/* Nav items */}
          <div className="flex-1 py-4 space-y-1 px-2">
            {NAV_ITEMS.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                    isActive
                      ? 'bg-primary/10 text-primary border border-primary/20'
                      : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-primary' : ''}`} />
                    <span className="hidden xl:block text-sm font-medium">{item.label}</span>
                    {isActive && (
                      <motion.div
                        className="hidden xl:block ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                        layoutId="nav-dot"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Bottom nav (mobile) */}
      <nav className="lg:hidden flex border-t border-bg-border bg-bg-surface">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.exact}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${
                isActive ? 'text-primary' : 'text-text-muted'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
                <span className="text-xs font-medium">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

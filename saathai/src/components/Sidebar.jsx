import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Phone, Bell, User, Pill, Settings, LogOut,
  Heart, Sparkles
} from 'lucide-react'

const links = [
  { to: '/',          icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/calls',     icon: Phone,           label: 'Call History' },
  { to: '/alerts',    icon: Bell,            label: 'Alerts' },
  { to: '/elder',     icon: User,            label: 'Elder Profile' },
  { to: '/medicines', icon: Pill,            label: 'Medications' },
  { to: '/settings',  icon: Settings,        label: 'Settings' },
]

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-white border-r border-cream-300 flex flex-col sticky top-0">
      {/* Logo */}
      <div className="px-6 pt-8 pb-6 border-b border-cream-200">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-saffron-300 to-saffron-500 flex items-center justify-center shadow-sm">
            <Heart className="w-4.5 h-4.5 text-white" size={18} />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-stone-800 leading-none">SaathiAI</h1>
            <p className="text-xs text-stone-400 mt-0.5 font-body">Care companion</p>
          </div>
        </div>
      </div>

      {/* Elder Quick Card */}
      <div className="mx-4 mt-5 p-4 bg-cream-100 rounded-2xl border border-cream-300">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-saffron-400 flex items-center justify-center text-white font-semibold text-sm">
            KD
          </div>
          <div>
            <p className="text-sm font-semibold text-stone-800">Kamala Devi</p>
            <p className="text-xs text-stone-500">74 yrs · Kolkata</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-teal-400 blink"></span>
          <span className="text-xs text-teal-700 font-medium">Active · Next call 09:30</span>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-cream-200 space-y-1">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl">
          <Sparkles size={16} className="text-saffron-400" />
          <span className="text-xs text-stone-400">18-day streak 🔥</span>
        </div>
        <button className="nav-link w-full text-red-400 hover:text-red-600 hover:bg-red-50">
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </aside>
  )
}

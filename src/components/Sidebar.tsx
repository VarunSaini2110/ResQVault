import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import {
  LayoutDashboard, FileText, Building2, Calculator,
  ShieldAlert, BarChart3, Settings, LogOut, Zap,
  ChevronRight
} from 'lucide-react'

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard',       to: '/' },
  { icon: FileText,        label: 'Invoices',         to: '/invoices' },
  { icon: Building2,       label: 'Vendors',          to: '/vendors' },
  { icon: Calculator,      label: 'GL Accounts',      to: '/gl' },
  { icon: ShieldAlert,     label: 'Compliance',       to: '/compliance' },
  { icon: BarChart3,       label: 'Reports',          to: '/reports' },
]

export default function Sidebar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    : user?.email?.slice(0, 2).toUpperCase() ?? 'AP'

  return (
    <aside className="flex flex-col h-screen w-[240px] flex-shrink-0 border-r"
      style={{
        background: 'var(--surface-card)',
        borderColor: 'var(--surface-border)',
        position: 'sticky',
        top: 0,
      }}>

      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: 'var(--surface-border)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
          <Zap size={16} color="white" />
        </div>
        <div>
          <p className="font-bold text-sm" style={{ color: 'var(--text-primary)', fontFamily: 'Plus Jakarta Sans' }}>AuraAP</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Enterprise</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-xs font-semibold uppercase tracking-widest px-3 mb-3"
          style={{ color: 'var(--text-muted)' }}>Main Menu</p>

        {NAV_ITEMS.map(({ icon: Icon, label, to }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={16} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={13} style={{ opacity: 0.4 }} />
          </NavLink>
        ))}

        {/* Divider */}
        <div className="my-3 border-t" style={{ borderColor: 'var(--surface-border-subtle)' }} />

        <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Settings size={16} />
          <span className="flex-1">Settings</span>
          <ChevronRight size={13} style={{ opacity: 0.4 }} />
        </NavLink>
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t" style={{ borderColor: 'var(--surface-border)' }}>
        <div className="flex items-center gap-3 p-3 rounded-xl mb-2"
          style={{ background: 'rgba(255,255,255,0.03)' }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white' }}>
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
              {user?.user_metadata?.full_name || 'AP User'}
            </p>
            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
              {user?.email || 'demo@auraap.com'}
            </p>
          </div>
        </div>
        <button
          id="sidebar-signout"
          onClick={handleSignOut}
          className="nav-item w-full text-left"
          style={{ color: '#ef4444' }}>
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}

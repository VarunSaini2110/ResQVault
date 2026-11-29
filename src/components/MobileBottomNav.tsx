import { Link, useLocation } from 'react-router-dom'
import { LayoutGrid, ShieldAlert, Stethoscope, CreditCard } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function MobileBottomNav() {
  const location = useLocation()
  const { patient } = useApp()

  const isHome = location.pathname === '/'
  const isEmergency = location.pathname.startsWith('/emergency')
  const isDoctor = location.pathname.startsWith('/doctor')
  const isDashboard =
    location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/patient')

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-slate-950/98 backdrop-blur-xl border-t border-slate-800/90 shadow-[0_-10px_25px_rgba(0,0,0,0.8)]"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 0.5rem))' }}
    >
      <div className="max-w-md mx-auto px-4 py-1.5 flex items-center justify-around">
        <Link
          to="/"
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all ${
            isHome
              ? 'text-white font-bold'
              : 'text-slate-400 hover:text-slate-200 font-medium'
          }`}
        >
          <div className={`p-1 rounded-lg ${isHome ? 'bg-slate-800 text-white' : 'text-slate-400'}`}>
            <LayoutGrid size={17} />
          </div>
          <span className="text-[10px]">Overview</span>
        </Link>

        <Link
          to={`/emergency/${patient.id}`}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all ${
            isEmergency
              ? 'text-red-400 font-bold'
              : 'text-slate-400 hover:text-red-400 font-medium'
          }`}
        >
          <div
            className={`p-1 rounded-lg ${
              isEmergency ? 'bg-red-600 text-white shadow-md shadow-red-950/50' : 'text-red-400'
            }`}
          >
            <ShieldAlert size={17} />
          </div>
          <span className="text-[10px]">Emergency</span>
        </Link>

        <Link
          to="/doctor"
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all ${
            isDoctor
              ? 'text-sky-400 font-bold'
              : 'text-slate-400 hover:text-sky-400 font-medium'
          }`}
        >
          <div
            className={`p-1 rounded-lg ${
              isDoctor ? 'bg-sky-600 text-white shadow-md shadow-sky-950/50' : 'text-sky-400'
            }`}
          >
            <Stethoscope size={17} />
          </div>
          <span className="text-[10px]">Doctor</span>
        </Link>

        <Link
          to="/dashboard"
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all ${
            isDashboard
              ? 'text-emerald-400 font-bold'
              : 'text-slate-400 hover:text-emerald-400 font-medium'
          }`}
        >
          <div
            className={`p-1 rounded-lg ${
              isDashboard ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50' : 'text-emerald-400'
            }`}
          >
            <CreditCard size={17} />
          </div>
          <span className="text-[10px]">My Vault</span>
        </Link>
      </div>
    </nav>
  )
}

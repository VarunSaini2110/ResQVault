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
      className="md:hidden fixed bottom-3 left-3 right-3 z-50 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-2xl p-1.5 flex items-center justify-around shadow-2xl shadow-black/80"
      style={{ paddingBottom: 'calc(0.375rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <Link
        to="/"
        className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
          isHome
            ? 'bg-slate-800 text-white shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <LayoutGrid size={17} />
        <span>Overview</span>
      </Link>

      <Link
        to={`/emergency/${patient.id}`}
        className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
          isEmergency
            ? 'bg-red-600 text-white shadow-md shadow-red-950/50'
            : 'text-slate-400 hover:text-red-400'
        }`}
      >
        <ShieldAlert size={17} className={isEmergency ? 'text-white' : 'text-red-400'} />
        <span>Emergency</span>
      </Link>

      <Link
        to="/doctor"
        className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
          isDoctor
            ? 'bg-sky-600 text-white shadow-md shadow-sky-950/50'
            : 'text-slate-400 hover:text-sky-400'
        }`}
      >
        <Stethoscope size={17} className={isDoctor ? 'text-white' : 'text-sky-400'} />
        <span>Doctor</span>
      </Link>

      <Link
        to="/dashboard"
        className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
          isDashboard
            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50'
            : 'text-slate-400 hover:text-emerald-400'
        }`}
      >
        <CreditCard size={17} className={isDashboard ? 'text-white' : 'text-emerald-400'} />
        <span>QR Card</span>
      </Link>
    </nav>
  )
}

import { Link, useLocation } from 'react-router-dom'
import {
  ShieldAlert,
  Stethoscope,
  CreditCard,
  RotateCcw,
  Heart,
  LayoutGrid,
  LogIn
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { NotificationCenter } from './NotificationCenter'
import { RoleSwitcher } from './RoleSwitcher'

export default function ResQNavbar() {
  const location = useLocation()
  const { patient, openAuthModal } = useApp()

  const handleResetData = () => {
    if (confirm('Reset demo data to default patient profiles?')) {
      localStorage.removeItem('resqvault_patients_v2')
      localStorage.removeItem('resqvault_active_id')
      localStorage.removeItem('resqvault_patient')
      localStorage.removeItem('resqvault_doctor_auth')
      localStorage.removeItem('resqvault_patient_auth')
      localStorage.removeItem('resqvault_notifications')
      window.location.reload()
    }
  }

  const isHome = location.pathname === '/'
  const isEmergency = location.pathname.startsWith('/emergency')
  const isDoctor = location.pathname.startsWith('/doctor')
  const isDashboard = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/patient')

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white shadow-sm">
            <Heart size={16} className="fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-white tracking-tight">
                ResQVault
              </span>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                ABDM
              </span>
            </div>
            <span className="text-[10px] text-slate-400 block -mt-0.5 font-medium">
              Emergency Medical Record System
            </span>
          </div>
        </Link>

        {/* Center Navigation Tabs (Only Core, 100% Functional Portals) */}
        <nav className="hidden md:flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1 rounded-xl text-xs flex-shrink-0">
          <Link
            to="/"
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition-colors ${
              isHome
                ? 'bg-slate-800 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <LayoutGrid size={13} />
            <span>Overview</span>
          </Link>

          <Link
            to={`/emergency/${patient.id}`}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition-colors ${
              isEmergency
                ? 'bg-red-600 text-white font-semibold'
                : 'text-slate-400 hover:text-red-400 hover:bg-red-950/20'
            }`}
          >
            <ShieldAlert size={13} className={isEmergency ? 'text-white' : 'text-red-400'} />
            <span>Emergency</span>
          </Link>

          <Link
            to="/doctor"
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition-colors ${
              isDoctor
                ? 'bg-sky-600 text-white font-semibold'
                : 'text-slate-400 hover:text-sky-400 hover:bg-sky-950/20'
            }`}
          >
            <Stethoscope size={13} className={isDoctor ? 'text-white' : 'text-sky-400'} />
            <span>Doctor</span>
          </Link>

          <Link
            to="/dashboard"
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition-colors ${
              isDashboard
                ? 'bg-emerald-600 text-white font-semibold'
                : 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-950/20'
            }`}
          >
            <CreditCard size={13} className={isDashboard ? 'text-white' : 'text-emerald-400'} />
            <span>QR Card</span>
          </Link>
        </nav>

        {/* Right Controls - Minimal, Pristine, Zero Overflow */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Sign In / Login Gateway */}
          <button
            onClick={() => openAuthModal('DOCTOR')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-colors shadow-sm flex-shrink-0"
            title="Sign In with Doctor or Patient Credentials"
          >
            <LogIn size={13} className="text-sky-400" />
            <span className="hidden sm:inline">Sign In</span>
          </button>

          {/* Real-Time Notification Center */}
          <NotificationCenter />

          {/* Full Persona Switcher */}
          <RoleSwitcher />

          {/* Reset Demo Data Button */}
          <button
            onClick={handleResetData}
            title="Reset demo data"
            className="flex items-center gap-1 p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-lg text-xs transition-colors flex-shrink-0"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Mobile Floating Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-3 left-3 right-3 z-50 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl p-1 flex items-center justify-around shadow-xl">
        <Link
          to="/"
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            isHome ? 'bg-slate-800 text-white' : 'text-slate-400'
          }`}
        >
          <LayoutGrid size={15} />
          <span>Home</span>
        </Link>
        <Link
          to={`/emergency/${patient.id}`}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            isEmergency ? 'bg-red-600 text-white' : 'text-slate-400'
          }`}
        >
          <ShieldAlert size={15} />
          <span>Emergency</span>
        </Link>
        <Link
          to="/doctor"
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            isDoctor ? 'bg-sky-600 text-white' : 'text-slate-400'
          }`}
        >
          <Stethoscope size={15} />
          <span>Doctor</span>
        </Link>
        <Link
          to="/dashboard"
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            isDashboard ? 'bg-emerald-600 text-white' : 'text-slate-400'
          }`}
        >
          <CreditCard size={15} />
          <span>QR Card</span>
        </Link>
      </nav>
    </header>
  )
}

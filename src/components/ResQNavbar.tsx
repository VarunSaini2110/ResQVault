import { Link, useLocation } from 'react-router-dom'
import {
  ShieldAlert,
  Stethoscope,
  CreditCard,
  Heart,
  LayoutGrid,
  LogIn,
  UserCheck,
  LogOut
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { NotificationCenter } from './NotificationCenter'

export default function ResQNavbar() {
  const location = useLocation()
  const {
    patient,
    doctor,
    isPatientAuthenticated,
    isDoctorAuthenticated,
    logoutPatient,
    logoutDoctor,
    openAuthModal
  } = useApp()

  const isHome = location.pathname === '/'
  const isEmergency = location.pathname.startsWith('/emergency')
  const isDoctor = location.pathname.startsWith('/doctor')
  const isDashboard = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/patient')

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group flex-shrink-0 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white shadow-sm flex-shrink-0">
            <Heart size={16} className="fill-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-base font-bold text-white tracking-tight truncate">
                ResQVault
              </span>
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                ABDM
              </span>
            </div>
            <span className="hidden sm:block text-[10px] text-slate-400 -mt-0.5 font-medium truncate">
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
            <span>Patient Profile</span>
          </Link>
        </nav>

        {/* Right Controls - Real Authentication State */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {/* Real-Time Notification Center */}
          <NotificationCenter />

          {isPatientAuthenticated ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 shadow-md hover:brightness-110 transition active:scale-95"
              >
                <UserCheck size={15} className="text-emerald-400" />
                <span className="truncate max-w-[110px] sm:max-w-[150px]">{patient.name}</span>
              </Link>
              <button
                onClick={logoutPatient}
                title="Log out of health profile"
                className="p-2 text-slate-400 hover:text-red-400 rounded-xl hover:bg-slate-900 border border-transparent hover:border-slate-800 transition active:scale-95"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : isDoctorAuthenticated ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/doctor"
                className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-sky-950/80 border border-sky-500/40 text-sky-300 shadow-md hover:brightness-110 transition active:scale-95"
              >
                <Stethoscope size={15} className="text-sky-400" />
                <span className="truncate max-w-[110px] sm:max-w-[150px]">{doctor.name}</span>
              </Link>
              <button
                onClick={logoutDoctor}
                title="Log out of clinician portal"
                className="p-2 text-slate-400 hover:text-red-400 rounded-xl hover:bg-slate-900 border border-transparent hover:border-slate-800 transition active:scale-95"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => openAuthModal('PATIENT')}
                className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-900/40 hover:shadow-emerald-600/30 transition-all duration-150 active:scale-95"
              >
                <LogIn size={15} />
                <span>Sign In</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

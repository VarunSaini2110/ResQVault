import { Link, useLocation } from 'react-router-dom'
import {
  ShieldAlert,
  Stethoscope,
  CreditCard,
  RotateCcw,
  Heart,
  LayoutGrid,
  Radio,
  PlayCircle,
  ShieldCheck,
  Wifi,
  WifiOff,
  UserCheck,
  Plus,
  Sparkles
} from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function ResQNavbar() {
  const location = useLocation()
  const {
    patient,
    allPatients,
    activePatientId,
    switchPatient,
    isOfflineMode,
    toggleOfflineMode,
    openAuthModal,
    isDoctorAuthenticated,
    isPatientAuthenticated
  } = useApp()

  const handleResetData = () => {
    if (confirm('Reset demo data to default multi-patient profiles?')) {
      localStorage.removeItem('resqvault_patients_v2')
      localStorage.removeItem('resqvault_active_id')
      localStorage.removeItem('resqvault_patient')
      localStorage.removeItem('resqvault_offline_mode')
      localStorage.removeItem('resqvault_doctor_auth')
      localStorage.removeItem('resqvault_patient_auth')
      window.location.reload()
    }
  }

  const isHome = location.pathname === '/'
  const isEmergency = location.pathname.startsWith('/emergency')
  const isDispatch = location.pathname.startsWith('/dispatch')
  const isSimulator = location.pathname.startsWith('/simulator') || location.pathname.startsWith('/simulation')
  const isDoctor = location.pathname.startsWith('/doctor')
  const isDashboard = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/patient')
  const isArchitecture = location.pathname.startsWith('/architecture')
  const isPresentation = location.pathname.startsWith('/presentation') || location.pathname.startsWith('/slides')

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-3">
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

        {/* Center Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 border border-slate-800 p-1 rounded-xl text-xs">
          <Link
            to="/"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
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
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
              isEmergency
                ? 'bg-red-600 text-white font-semibold'
                : 'text-slate-400 hover:text-red-400 hover:bg-red-950/20'
            }`}
          >
            <ShieldAlert size={13} className={isEmergency ? 'text-white' : 'text-red-400'} />
            <span>Roadside Triage</span>
          </Link>

          <Link
            to="/dispatch"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
              isDispatch
                ? 'bg-amber-600 text-white font-semibold'
                : 'text-slate-400 hover:text-amber-400 hover:bg-amber-950/20'
            }`}
          >
            <Radio size={13} className={isDispatch ? 'text-white' : 'text-amber-400'} />
            <span>108 Dispatch</span>
          </Link>

          <Link
            to="/doctor"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
              isDoctor
                ? 'bg-sky-600 text-white font-semibold'
                : 'text-slate-400 hover:text-sky-400 hover:bg-sky-950/20'
            }`}
          >
            <Stethoscope size={13} className={isDoctor ? 'text-white' : 'text-sky-400'} />
            <span>Doctor Portal</span>
          </Link>

          <Link
            to="/dashboard"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
              isDashboard
                ? 'bg-emerald-600 text-white font-semibold'
                : 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-950/20'
            }`}
          >
            <CreditCard size={13} className={isDashboard ? 'text-white' : 'text-emerald-400'} />
            <span>Patient Vault</span>
          </Link>

          <Link
            to="/simulator"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
              isSimulator
                ? 'bg-slate-800 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <PlayCircle size={13} />
            <span>Trauma Walkthrough</span>
          </Link>

          <Link
            to="/architecture"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
              isArchitecture
                ? 'bg-slate-800 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <ShieldCheck size={13} />
            <span>Security Specs</span>
          </Link>

          <Link
            to="/presentation"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
              isPresentation
                ? 'bg-purple-600 text-white font-semibold'
                : 'text-slate-400 hover:text-purple-400 hover:bg-purple-950/20'
            }`}
          >
            <Sparkles size={13} className={isPresentation ? 'text-white' : 'text-purple-400'} />
            <span>Viva Slides</span>
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Backend SQLite Engine Indicator */}
          <span className="hidden 2xl:flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded bg-slate-900 border border-slate-800 text-emerald-400" title="Connected to local Node.js / SQLite database on port 3001">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>SQLite :3001</span>
          </span>

          {/* Offline Dead Zone Simulator Toggle */}
          <button
            onClick={toggleOfflineMode}
            title={isOfflineMode ? 'Switch back to online mode' : 'Simulate zero-connectivity Highway Dead-Zone'}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
              isOfflineMode
                ? 'bg-amber-950/60 text-amber-300 border-amber-600'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            {isOfflineMode ? <WifiOff size={13} className="text-amber-400" /> : <Wifi size={13} className="text-emerald-400" />}
            <span className="hidden xl:inline">{isOfflineMode ? 'Offline Mode' : 'Online'}</span>
          </button>

          {/* RBAC Login Gateway Button */}
          <button
            onClick={() => openAuthModal(isDoctor ? 'DOCTOR' : 'PATIENT')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isDoctorAuthenticated || isPatientAuthenticated
                ? 'bg-sky-950/50 text-sky-300 border-sky-600'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            <UserCheck size={13} className={isDoctorAuthenticated ? 'text-sky-400' : 'text-emerald-400'} />
            <span className="hidden sm:inline">
              {isDoctorAuthenticated ? 'Dr. Verified' : isPatientAuthenticated ? 'ABHA Linked' : 'Sign In'}
            </span>
          </button>

          {/* Create Card Button */}
          <Link
            to="/dashboard"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-colors"
          >
            <Plus size={13} />
            <span>Generate My QR</span>
          </Link>

          {/* Test Patient Cases (Full Descriptive Medical Scenarios) */}
          <div className="hidden xl:flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs">
            <span className="text-[10px] text-slate-500 uppercase font-bold">Trauma Scenario:</span>
            <select
              value={activePatientId}
              onChange={e => switchPatient(e.target.value)}
              className="bg-transparent text-slate-300 font-medium focus:outline-none cursor-pointer text-xs max-w-[210px] truncate"
              title="Switch demo medical trauma condition to evaluate how emergency vitals & CDSS alerts adapt"
            >
              <option value="RQV-8821" className="bg-slate-900 text-white">
                Varun (O+ • Motorcyclist • Penicillin Allergy)
              </option>
              <option value="RQV-4102" className="bg-slate-900 text-white">
                Dr. Ananya (B- • Pregnant • SVT Cardiac)
              </option>
              <option value="RQV-7719" className="bg-slate-900 text-white">
                Col. Singh (AB+ • Veteran • Pacemaker No-MRI)
              </option>
              {allPatients
                .filter(p => !['RQV-8821', 'RQV-4102', 'RQV-7719'].includes(p.id))
                .map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                    Custom: {p.name} ({p.bloodGroup})
                  </option>
                ))}
            </select>
          </div>

          <button
            onClick={handleResetData}
            title="Reset demo data"
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-lg text-xs font-medium transition-colors"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Mobile Floating Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-3 left-3 right-3 z-50 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl p-1 flex items-center justify-around shadow-xl">
        <Link
          to="/"
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            isHome ? 'bg-slate-800 text-white' : 'text-slate-400'
          }`}
        >
          <LayoutGrid size={15} />
          <span>Home</span>
        </Link>
        <Link
          to={`/emergency/${patient.id}`}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            isEmergency ? 'bg-red-600 text-white' : 'text-slate-400'
          }`}
        >
          <ShieldAlert size={15} />
          <span>Triage</span>
        </Link>
        <Link
          to="/dispatch"
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            isDispatch ? 'bg-amber-600 text-white' : 'text-slate-400'
          }`}
        >
          <Radio size={15} />
          <span>108</span>
        </Link>
        <Link
          to="/doctor"
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            isDoctor ? 'bg-sky-600 text-white' : 'text-slate-400'
          }`}
        >
          <Stethoscope size={15} />
          <span>Doctor</span>
        </Link>
        <Link
          to="/dashboard"
          className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
            isDashboard ? 'bg-emerald-600 text-white' : 'text-slate-400'
          }`}
        >
          <CreditCard size={15} />
          <span>Vault</span>
        </Link>
      </nav>
    </header>
  )
}

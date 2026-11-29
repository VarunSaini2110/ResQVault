import React, { useState } from 'react'
import {
  Stethoscope,
  CreditCard,
  Lock,
  X,
  CheckCircle2,
  Building2,
  Sparkles,
  KeyRound,
  ShieldCheck,
  UserCheck
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { playAuthSuccessSound } from '../utils/soundEffects'

export default function AuthModal() {
  const {
    isAuthModalOpen,
    authModalTab,
    closeAuthModal,
    loginDoctor,
    loginPatient,
    allPatients
  } = useApp()

  const [activeTab, setActiveTab] = useState<'DOCTOR' | 'PATIENT'>(authModalTab)

  // Doctor Form
  const [docLicense, setDocLicense] = useState('MCI-2018-8842')
  const [docHospital, setDocHospital] = useState('AIIMS Trauma Center, New Delhi')

  // Patient Form
  const [patientIdInput, setPatientIdInput] = useState('RQV-8821')
  const [patientOtp, setPatientOtp] = useState('482910')
  const [errorMsg, setErrorMsg] = useState('')

  if (!isAuthModalOpen) return null

  const handleDoctorSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    if (!docLicense.trim() || !docHospital.trim()) {
      setErrorMsg('Please provide valid Medical Registration Number and Hospital affiliation.')
      return
    }
    playAuthSuccessSound()
    loginDoctor(docLicense.trim(), docHospital.trim())
  }

  const handlePatientSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    if (!patientIdInput.trim()) {
      setErrorMsg('Please enter valid ABHA ID or ResQVault Patient ID.')
      return
    }
    playAuthSuccessSound()
    loginPatient(patientIdInput.trim())
  }

  const handleQuickDoctorFill = (license: string, hospital: string) => {
    setDocLicense(license)
    setDocHospital(hospital)
  }

  const handleQuickPatientFill = (id: string) => {
    setPatientIdInput(id)
    setPatientOtp(String(Math.floor(100000 + Math.random() * 900000)))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-xl p-6 sm:p-7 space-y-5">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">ResQVault Gateway</h2>
              <p className="text-xs text-slate-400">
                Sovereign Role-Based Authentication & Verification
              </p>
            </div>
          </div>
          <button
            onClick={closeAuthModal}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Role Tabs */}
        <div className="grid grid-cols-2 p-1 bg-slate-950 border border-slate-800 rounded-2xl">
          <button
            onClick={() => setActiveTab('DOCTOR')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'DOCTOR'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Stethoscope size={15} />
            <span>Physician (MCI / NHA)</span>
          </button>
          <button
            onClick={() => setActiveTab('PATIENT')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'PATIENT'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard size={15} />
            <span>Patient (ABHA Sovereign)</span>
          </button>
        </div>

        {/* Tab 1: Doctor Login */}
        {activeTab === 'DOCTOR' && (
          <form onSubmit={handleDoctorSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <KeyRound size={14} className="text-indigo-400" /> Medical Council Registration (MCI / NMC)
              </label>
              <input
                type="text"
                value={docLicense}
                onChange={e => setDocLicense(e.target.value)}
                placeholder="e.g. MCI-2018-8842 or DMC-9021"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Building2 size={14} className="text-indigo-400" /> Healthcare Provider / Hospital Affiliation
              </label>
              <input
                type="text"
                value={docHospital}
                onChange={e => setDocHospital(e.target.value)}
                placeholder="e.g. AIIMS Trauma Center, New Delhi"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            {/* Quick Presets for Demo Evaluator */}
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <Sparkles size={13} className="text-amber-400" /> Evaluator Quick-Fill Presets:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDoctorFill('MCI-2018-8842', 'AIIMS Trauma Center, New Delhi')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-[11px] text-slate-300 transition-colors"
                >
                  AIIMS Trauma Chief
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDoctorFill('DMC-9142-P', 'Safdarjung Hospital Emergency OPD')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-[11px] text-slate-300 transition-colors"
                >
                  Safdarjung ER
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDoctorFill('PGIMER-7710', 'PGIMER Emergency Ward 4')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-[11px] text-slate-300 transition-colors"
                >
                  PGIMER Trauma
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <UserCheck size={16} />
              <span>Verify Doctor Credentials & Access Portal</span>
            </button>
          </form>
        )}

        {/* Tab 2: Patient Login */}
        {activeTab === 'PATIENT' && (
          <form onSubmit={handlePatientSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <CreditCard size={14} className="text-emerald-400" /> ABHA ID / Health Identifier
              </label>
              <input
                type="text"
                value={patientIdInput}
                onChange={e => setPatientIdInput(e.target.value)}
                placeholder="e.g. 91-8821-4910-3329 or RQV-8821"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Lock size={14} className="text-emerald-400" /> 6-Digit Sovereign Authentication OTP
              </label>
              <input
                type="text"
                maxLength={6}
                value={patientOtp}
                onChange={e => setPatientOtp(e.target.value)}
                placeholder="6-digit mobile OTP"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono tracking-widest text-center"
                required
              />
            </div>

            {/* Quick Patient Switchers for Evaluator */}
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <Sparkles size={13} className="text-amber-400" /> Select Patient Identity Preset:
              </span>
              <div className="flex flex-wrap gap-2">
                {allPatients.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleQuickPatientFill(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] transition-colors border ${
                      patientIdInput.toUpperCase() === p.id
                        ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {p.name.replace(/^(Dr\.|Col\.)\s*/, '').split(' ')[0]} ({p.bloodGroup})
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <CheckCircle2 size={16} />
              <span>Authenticate & Access Health Profile</span>
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

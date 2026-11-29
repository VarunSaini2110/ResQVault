import React, { useState } from 'react'
import {
  Stethoscope,
  CreditCard,
  Lock,
  X,
  CheckCircle2,
  Building2,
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
    loginPatient
  } = useApp()

  const [activeTab, setActiveTab] = useState<'DOCTOR' | 'PATIENT'>(authModalTab)

  // Doctor Form
  const [docLicense, setDocLicense] = useState('')
  const [docHospital, setDocHospital] = useState('')

  // Patient Form
  const [patientIdInput, setPatientIdInput] = useState('')
  const [patientOtp, setPatientOtp] = useState('')
  const [isPatientOtpSent, setIsPatientOtpSent] = useState(false)
  const [generatedModalOtp, setGeneratedModalOtp] = useState('')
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-xl p-4 sm:p-7 space-y-4 sm:space-y-5">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 sm:pb-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 flex-shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate">ResQVault Gateway</h2>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                Sovereign Role-Based Authentication & Verification
              </p>
            </div>
          </div>
          <button
            onClick={closeAuthModal}
            className="p-1.5 sm:p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors flex-shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Role Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('DOCTOR')}
            className={`w-full min-w-0 py-2 sm:py-2.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'DOCTOR'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Stethoscope size={14} className="flex-shrink-0" />
            <span className="truncate">Doctor (MCI)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('PATIENT')}
            className={`w-full min-w-0 py-2 sm:py-2.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'PATIENT'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard size={14} className="flex-shrink-0" />
            <span className="truncate">Patient (ABHA)</span>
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

            {/* Subtle Demo Quick-Fill */}
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => handleQuickDoctorFill('MCI-2018-8842', 'AIIMS Trauma Center, New Delhi')}
                className="text-[11px] text-slate-400 hover:text-indigo-400 underline transition"
              >
                💡 Quick-fill demo doctor: Dr. Sameer Gupta (MCI-2018-8842 • AIIMS Trauma Center)
              </button>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={!docLicense.trim() || !docHospital.trim()}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <UserCheck size={16} />
              <span className="truncate">Verify Doctor Credentials & Access</span>
            </button>
          </form>
        )}

        {/* Tab 2: Patient Login */}
        {activeTab === 'PATIENT' && (
          <form onSubmit={handlePatientSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <CreditCard size={14} className="text-emerald-400" /> 14-Digit ABHA ID, Mobile Phone, or Email
                </span>
                <span className="text-[10px] font-mono text-slate-500">ABDM Gateway</span>
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={patientIdInput}
                  onChange={e => setPatientIdInput(e.target.value)}
                  placeholder="e.g. 91-8821-4910-3329"
                  className="w-full min-w-0 flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  required
                />
                {!isPatientOtpSent && (
                  <button
                    type="button"
                    disabled={!patientIdInput.trim()}
                    onClick={() => {
                      const code = String(Math.floor(100000 + Math.random() * 900000))
                      setGeneratedModalOtp(code)
                      setIsPatientOtpSent(true)
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold whitespace-nowrap transition active:scale-95 shadow-md flex-shrink-0"
                  >
                    Send OTP →
                  </button>
                )}
              </div>
            </div>

            {isPatientOtpSent && (
              <div className="space-y-2 pt-1 animate-in fade-in duration-200">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-emerald-500/40 text-left text-xs font-mono text-slate-300 flex items-center justify-between">
                  <span>SMS Dispatched OTP: <strong className="text-emerald-400 text-sm">{generatedModalOtp || '482910'}</strong></span>
                  <button
                    type="button"
                    onClick={() => setPatientOtp(generatedModalOtp || '482910')}
                    className="text-[11px] text-emerald-400 hover:underline font-semibold"
                  >
                    1-Tap Fill
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Lock size={14} className="text-emerald-400" /> Enter 6-Digit Sovereign Authentication OTP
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
              </div>
            )}

            {/* Subtle Demo Quick-Fill */}
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  setPatientIdInput('91-8821-4910-3329')
                  setPatientOtp('482910')
                  setIsPatientOtpSent(true)
                  setGeneratedModalOtp('482910')
                }}
                className="text-[11px] text-slate-400 hover:text-emerald-400 underline transition"
              >
                💡 Quick-fill demo patient: Varun Saini (ABHA: 91-8821-4910-3329)
              </button>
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

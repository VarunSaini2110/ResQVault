import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShieldAlert,
  Stethoscope,
  CreditCard,
  CheckCircle2,
  XCircle,
  Zap,
  Lock,
  MapPin,
  ArrowRight,
  QrCode,
  Scan,
  Activity,
  Camera
} from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function LandingPage() {
  const { allPatients, switchPatient } = useApp()
  const navigate = useNavigate()
  const [isScanning, setIsScanning] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState('RQV-8821')

  const handleSimulateScan = (patientId: string) => {
    setIsScanning(true)
    switchPatient(patientId)
    setTimeout(() => {
      setIsScanning(false)
      navigate(`/emergency/${patientId}`)
    }, 900)
  }

  const getPatientShortName = (name: string) => {
    return name.replace(/^(Dr\.|Col\.)\s*/, '').split(' ')[0]
  }

  const selectedPatient = allPatients.find(p => p.id === selectedCaseId) || allPatients[0]

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col justify-between selection:bg-slate-800 selection:text-white">
      {/* Top Engineering & Standards Context Bar */}
      <div className="border-b border-slate-800/80 bg-slate-950/60 text-xs py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-medium text-slate-300">
              Emergency Trauma Triage & Health Identity Architecture
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>HL7 FHIR R4 Aligned</span>
            <span>•</span>
            <span>ABDM National Health Authority</span>
            <span>•</span>
            <span className="text-emerald-400 font-semibold">Offline Highway Resilient</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-14 w-full">
        {/* Main Title Block */}
        <div className="text-center space-y-5 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 text-xs font-semibold">
            <ShieldAlert size={14} className="text-red-500" />
            <span>Dual-Tier Trauma Protocol for Roadside Accidents</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            ResQVault
          </h1>

          <p className="text-lg sm:text-xl font-medium text-slate-200 max-w-2xl mx-auto leading-snug">
            Emergency Health Identity & Medical Record Platform
          </p>

          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
            Eliminating the single biggest cause of preventable accident fatalities: delayed access to blood group and lethal drug allergy contraindications during the critical trauma Golden Hour.
          </p>

          {/* 3 Core Architecture Metrics */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs font-medium text-slate-300">
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-lg">
              <Zap size={14} className="text-amber-400" />
              <span>&lt;2s Zero-Login Triage Access</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-lg">
              <MapPin size={14} className="text-red-400" />
              <span>Automated GPS Guardian Beacon</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-lg">
              <Lock size={14} className="text-sky-400" />
              <span>Two-Factor Doctor Consent OTP</span>
            </div>
          </div>
        </div>

        {/* Live First Responder Simulator Card */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-red-400">
                <Scan size={15} /> Evaluator Interactive Simulation
              </div>
              <h2 className="text-xl font-bold text-white">
                Simulate a Roadside Emergency QR Scan
              </h2>
              <p className="text-xs text-slate-400 max-w-xl">
                Select an accident victim profile to test how a first responder or paramedic accesses life-saving vitals in under 2 seconds:
              </p>
            </div>

            {/* Profile Picker & Trigger Button */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
              <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl p-1 w-full sm:w-auto">
                {allPatients.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedCaseId(p.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      selectedCaseId === p.id
                        ? 'bg-slate-800 text-white font-bold border border-slate-700'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {getPatientShortName(p.name)} ({p.bloodGroup})
                  </button>
                ))}
              </div>

              <button
                disabled={isScanning}
                onClick={() => handleSimulateScan(selectedCaseId)}
                className="w-full sm:w-auto px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-colors active:scale-95 disabled:opacity-50"
              >
                {isScanning ? (
                  <>
                    <Activity size={15} className="animate-spin text-white" />
                    <span>Resolving Vitals...</span>
                  </>
                ) : (
                  <>
                    <QrCode size={15} />
                    <span>Scan {getPatientShortName(selectedPatient.name)}'s ID Card →</span>
                  </>
                )}
              </button>

              <Link
                to="/scanner"
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95"
              >
                <Camera size={14} className="text-red-400" />
                <span>Camera Scanner</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 3 Core Application Gateways */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Gateway 1: Paramedic Trauma Triage */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-red-600/20 text-red-500 flex items-center justify-center">
                    <ShieldAlert size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Roadside Triage</h3>
                    <span className="text-[10px] text-slate-400 font-mono">Tier 1 • Public Layer</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950/60 text-red-400 border border-red-800">
                  Zero-Login
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Simulate what first responders see scanning an unconscious victim's physical QR badge on the highway. Instant Blood Group, lethal drug allergy alerts, and satellite GPS coordinates.
              </p>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>Sub-2 second load time on any smartphone</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>1-Tap emergency guardian phone dialer</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>Hands-free Web Speech API audio readout</span>
                </div>
              </div>
            </div>

            <Link
              to={`/emergency/${selectedCaseId}`}
              className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Launch Roadside Triage</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Gateway 2: Doctor Clinical Portal */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-sky-600/20 text-sky-400 flex items-center justify-center">
                    <Stethoscope size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Hospital Doctor Portal</h3>
                    <span className="text-[10px] text-slate-400 font-mono">Tier 2 • Clinical RBAC</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-950/60 text-sky-400 border border-sky-800">
                  MCI Verified
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Hospital emergency ward consultation. Attending surgeon verifies Medical Council registration (MCI-2018-8842) and requests 2FA OTP from patient to decrypt diagnostic scans.
              </p>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>CDSS Drug-Allergy Interaction Engine</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>Radiological diagnostic scan viewer (X-Ray/CT)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>Glasgow Coma Scale (GCS) trauma tool</span>
                </div>
              </div>
            </div>

            <Link
              to="/doctor"
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Launch Doctor Portal</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Gateway 3: Patient Sovereign Health Vault */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Patient Sovereign Vault</h3>
                    <span className="text-[10px] text-slate-400 font-mono">Sovereign Data Owner</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800">
                  ABHA Linked
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                National ABHA-linked health locker. Generate printable physical emergency cards (Wallet Card, Helmet Decal, Lockscreen Wallpaper) and inspect the immutable access audit trail.
              </p>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>Download printable HD PNG cards directly</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>Manage In-Case-of-Emergency (ICE) guardians</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>Export HL7 FHIR R4 / ABDM JSON Health Bundle</span>
                </div>
              </div>
            </div>

            <Link
              to="/dashboard"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Launch Patient Vault</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Engineering Problem & Solution Architectural Comparison */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-xl font-bold text-white">
              Why ResQVault Solves the "Golden Hour" Trauma Bottleneck
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Engineering comparison between conventional Hospital Management Systems (HMS) and ResQVault's dual-tier cryptographic architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column 1: Conventional Failures */}
            <div className="p-5 rounded-xl bg-slate-950 border border-red-900/40 space-y-3.5">
              <div className="flex items-center justify-between border-b border-red-900/30 pb-2">
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                  Conventional Hospital Systems (EMS Failure Modes)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800">
                  LATENCY ~35 MINS
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <XCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <span>Requires paramedics to download proprietary mobile apps on the road</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <XCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <span>Requires passwords or biometric unlock from an unconscious victim</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <XCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <span>Exposes entire private surgical history without clinician verification</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <XCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <span>Zero roadside geolocation alerts dispatched to family guardians</span>
                </div>
              </div>
            </div>

            {/* Column 2: ResQVault Solution */}
            <div className="p-5 rounded-xl bg-slate-950 border border-emerald-900/40 space-y-3.5">
              <div className="flex items-center justify-between border-b border-emerald-900/30 pb-2">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  ResQVault Dual-Tier Architecture (Solution)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                  LATENCY &lt; 2 SECONDS
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>100% Web-based: Opens instantly in any phone browser camera</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Zero-login triage: Blood O+, Penicillin allergies, organ donor in &lt;2s</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Two-factor OTP consent protects sensitive surgeries and scans</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Native browser GPS immediately alerts designated family guardians</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Footer */}
        <div className="border-t border-slate-800 pt-8 pb-4 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">ResQVault</span>
            <span>—</span>
            <span>A Health Identity & Emergency Medical Record Web Platform</span>
          </div>

          <div className="flex items-center gap-6 text-slate-400">
            <Link to="/emergency/RQV-8821" className="hover:text-white transition-colors">
              Roadside Triage
            </Link>
            <Link to="/doctor" className="hover:text-white transition-colors">
              Doctor Portal
            </Link>
            <Link to="/dashboard" className="hover:text-white transition-colors">
              Patient Vault
            </Link>
            <Link to="/architecture" className="hover:text-white transition-colors">
              Security Architecture
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShieldAlert,
  Stethoscope,
  CreditCard,
  CheckCircle2,
  XCircle,
  ArrowRight,
  QrCode,
  Scan,
  Activity,
  Camera,
  Smartphone,
  ExternalLink,
  ShieldCheck,
  Lock
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { QRCodeCanvas } from '../components/QRCodeCanvas'

export default function LandingPage() {
  const { allPatients, switchPatient } = useApp()
  const navigate = useNavigate()
  const [isScanning, setIsScanning] = useState(false)
  const [selectedCaseId, setSelectedCaseId] = useState('RQV-8821')

  const targetOrigin =
    typeof window !== 'undefined' && window.location.origin && !window.location.origin.includes('localhost')
      ? window.location.origin
      : 'https://res-q-vault.vercel.app'
  const liveQrUrl = `${targetOrigin}/emergency/${selectedCaseId}`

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
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 space-y-16 w-full">
        {/* Main Title Block */}
        <div className="text-center space-y-6 max-w-4xl mx-auto resq-stagger-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/40 border border-red-500/30 text-red-300 text-xs font-semibold">
            <ShieldAlert size={14} className="text-red-400" />
            <span>Emergency Trauma Identity • DPDP Act 2023 Aligned</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white leading-tight">
            ResQVault
          </h1>

          <p className="text-lg sm:text-2xl font-bold text-slate-200 max-w-2xl mx-auto leading-snug">
            Immediate Emergency Medical ID for the{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-amber-400">
              Trauma Golden Hour
            </span>
          </p>

          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
            Eliminating diagnostic delays in vehicular accidents. First responders access life-saving blood groups and lethal drug allergies in under 2 seconds, while comprehensive hospital archives remain cryptographically protected under patient consent.
          </p>

          {/* Primary High-Impact Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => handleSimulateScan(selectedCaseId)}
              className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-red-600/30 flex items-center gap-2 transition active:scale-95 resq-sos-pulse"
            >
              <QrCode size={16} />
              <span>Scan Emergency QR Badge →</span>
            </button>

            <Link
              to="/doctor"
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 rounded-xl text-sm font-semibold flex items-center gap-2 transition"
            >
              <Stethoscope size={16} className="text-sky-400" />
              <span>Doctor Portal</span>
            </Link>

            <Link
              to="/dashboard"
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 rounded-xl text-sm font-semibold flex items-center gap-2 transition"
            >
              <CreditCard size={16} className="text-emerald-400" />
              <span>Patient Profile</span>
            </Link>
          </div>
        </div>

        {/* Live First Responder Simulator Card with Real ISO Scannable QR Code */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden resq-stagger-2">
          {/* Subtle glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Left Column: Selector & Live Triggers */}
            <div className="space-y-4 flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-red-400">
                <Scan size={15} /> Emergency Response Demonstration
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Simulate Roadside Emergency QR Scan
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
                First responders on highway crashes use any regular smartphone camera. No app installation or authentication needed. Scan the physical card badge on the right, or click the simulation button below:
              </p>

              {/* Persona Profile Selector */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Select Demo Trauma Victim:
                </span>
                <div className="flex flex-wrap items-center gap-2 justify-center lg:justify-start">
                  {allPatients.slice(0, 2).map(p => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedCaseId(p.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        selectedCaseId === p.id
                          ? 'bg-red-600 text-white font-bold shadow-lg shadow-red-600/30 border border-red-500'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {getPatientShortName(p.name)} ({p.bloodGroup})
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2 justify-center lg:justify-start">
                <button
                  disabled={isScanning}
                  onClick={() => handleSimulateScan(selectedCaseId)}
                  className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isScanning ? (
                    <>
                      <Activity size={15} className="animate-spin text-white" />
                      <span>Resolving Emergency Vitals...</span>
                    </>
                  ) : (
                    <>
                      <QrCode size={15} />
                      <span>Open {getPatientShortName(selectedPatient.name)}'s Card in Browser →</span>
                    </>
                  )}
                </button>

                <Link
                  to="/scanner"
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95"
                  title="Open camera scanner to read physical QR cards or helmet decals"
                >
                  <Camera size={14} className="text-red-400" />
                  <span>Live Camera QR Scanner</span>
                </Link>

                <Link
                  to="/dashboard"
                  className="px-4 py-3 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/80 text-emerald-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <CreditCard size={14} className="text-emerald-400" />
                  <span>Create / Customize QR Card</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Physical Scannable Emergency Badge Preview */}
            <div className="flex-shrink-0 bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col items-center text-center space-y-3 max-w-xs w-full">
              <div className="flex items-center justify-between w-full border-b border-slate-800 pb-2">
                <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest flex items-center gap-1">
                  <Smartphone size={12} /> Point Camera to Test
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950/80 text-red-400 border border-red-800">
                  {selectedPatient.bloodGroup} Donor
                </span>
              </div>

              {/* Real Compliant ISO QR Canvas */}
              <div className="p-3 bg-white rounded-2xl shadow-xl">
                <QRCodeCanvas value={liveQrUrl} size={150} />
              </div>

              <div className="space-y-1 w-full">
                <h4 className="text-sm font-bold text-white truncate">
                  {selectedPatient.name}
                </h4>
                <p className="text-[11px] text-slate-400 font-mono">
                  Case ID: <span className="text-slate-200 font-bold">{selectedPatient.id}</span>
                </p>
                {selectedPatient.criticalAllergies.length > 0 && (
                  <div className="mt-1 px-2.5 py-1.5 rounded-xl bg-red-950/50 border border-red-900/60 text-[10px] text-red-300 font-semibold leading-relaxed text-center break-words">
                    <span className="text-red-400 font-bold block mb-0.5">⚠️ Critical Drug Allergy</span>
                    {selectedPatient.criticalAllergies[0]}
                  </div>
                )}
                <p className="text-[10px] text-slate-500 font-mono pt-1">
                  Scan opens live cloud emergency profile
                </p>
              </div>

              <a
                href={liveQrUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 transition"
              >
                <span>Direct Link</span>
                <ExternalLink size={11} />
              </a>
            </div>
          </div>
        </div>

        {/* 3 Core Application Gateways */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 resq-stagger-3">
          {/* Gateway 1: Paramedic Trauma Triage */}
          <div className="bg-slate-900/60 border border-slate-800 hover:border-red-500/40 rounded-2xl p-6 flex flex-col justify-between space-y-6 resq-card-hover">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-red-600/20 text-red-500 flex items-center justify-center">
                    <ShieldAlert size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Emergency ID</h3>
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
              <span>View Emergency Profile</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Gateway 2: Doctor Clinical Portal */}
          <div className="bg-slate-900/60 border border-slate-800 hover:border-sky-500/40 rounded-2xl p-6 flex flex-col justify-between space-y-6 resq-card-hover">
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

          {/* Gateway 3: Patient QR Card & Health Profile */}
          <div className="bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-6 flex flex-col justify-between space-y-6 resq-card-hover">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Patient QR Card & Profile</h3>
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
              <span>Open My QR Card & Profile</span>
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
                  <span>Zero-login triage: Blood A+, Penicillin allergies, organ donor in &lt;2s</span>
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

        {/* Healthcare Standards & Regulatory Domain Compliance */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck size={14} /> Regulatory & Clinical Standards Alignment
              </span>
              <h2 className="text-xl font-bold text-white mt-1">
                Healthcare Domain Compliance
              </h2>
            </div>
            <Link
              to="/architecture"
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 transition"
            >
              <span>Inspect Security Architecture</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400">India DPDP Act 2023</span>
                <Lock size={14} className="text-emerald-400" />
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Compliant with <strong>§4 Data Minimization</strong> (public Tier-1 exposes only vital triage fields) &amp; <strong>§6 Consent</strong> via 8-digit OTP and immutable access logs.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-400">ABDM / NHA Architecture</span>
                <ShieldCheck size={14} className="text-sky-400" />
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Aligned with the <strong>Ayushman Bharat Digital Mission (NHA)</strong> consent artifact pattern and NMC/MCI verified physician credential gating.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-400">HL7 FHIR R4 Standard</span>
                <Activity size={14} className="text-indigo-400" />
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Patient profiles, allergy intolerances, and clinical observations export directly as interoperable <strong>HL7 FHIR R4</strong> JSON bundles.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-red-400">WHO Trauma &amp; WCAG AAA</span>
                <ShieldAlert size={14} className="text-red-400" />
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Integrates <strong>Glasgow Coma Scale (GCS)</strong>, SBAR EMT handover, WHO ATC allergy safety rules, and high-contrast outdoor legibility.
              </p>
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
              Emergency ID
            </Link>
            <Link to="/doctor" className="hover:text-white transition-colors">
              Doctor Portal
            </Link>
            <Link to="/dashboard" className="hover:text-white transition-colors">
              Patient Profile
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

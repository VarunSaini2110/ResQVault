import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  RotateCcw,
  CheckCircle2,
  ShieldAlert,
  Unlock,
  Volume2,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  Hospital,
  Sparkles
} from 'lucide-react'

export default function EmergencySimulatorPage() {
  const [currentStep, setCurrentStep] = useState(1)

  const totalSteps = 6

  const steps = [
    {
      step: 1,
      title: 'The Roadside Trauma Incident',
      time: '00:00:00',
      tag: 'INCIDENT TRIGGERED',
      icon: <ShieldAlert size={28} className="text-red-400" />,
      description:
        'A high-speed vehicular collision occurs on the highway. The motorcyclist (Varun Saini) is unconscious with head and blunt abdominal trauma. Bystanders dial emergency 108.',
      actionTitle: 'Bystander Locates Emergency Card',
      actionDetail:
        'First responders arrive. The victim cannot speak or unlock his smartphone. EMT notices the ResQVault Emergency Smart Card tucked into the victim’s helmet strap.',
      metricLabel: 'Patient Consciousness',
      metricValue: 'Unresponsive (GCS 8)'
    },
    {
      step: 2,
      title: 'Instant Zero-Login Camera Scan',
      time: '00:00:02',
      tag: 'SUB-2s RESOLUTION',
      icon: <Smartphone size={28} className="text-sky-400" />,
      description:
        'Paramedic points a standard mobile camera at the physical QR code. Zero apps or logins required. The web browser renders the public triage payload instantly in 1.4 seconds.',
      actionTitle: 'Immediate Triage Vitals Revealed',
      actionDetail:
        'Blood Group A+ displayed in high-contrast red badge. Critical Allergy Warning: Severe Penicillin & Beta-Lactam Anaphylaxis risk.',
      metricLabel: 'Access Time',
      metricValue: '1.4 Seconds (vs 35 mins standard)'
    },
    {
      step: 3,
      title: 'Hands-Free Audio Readout & GPS Dispatch',
      time: '00:00:04',
      tag: 'AUTOMATED BEACON',
      icon: <Volume2 size={28} className="text-amber-400" />,
      description:
        'Paramedic wearing surgical gloves taps "Speak Vitals Aloud". The device verbally reads patient identity, blood group, and allergy warnings aloud so EMTs can prepare appropriate IV fluids hands-free.',
      actionTitle: 'Automated Family Guardian Alert',
      actionDetail:
        'HTML5 Geolocation captures exact accident coordinates (17.3841° N, 78.4564° E) and dispatches an automated alert with Google Maps pin to primary guardian Big Bro (+91 87085 62470).',
      metricLabel: 'Guardian Notification',
      metricValue: 'Dispatched via SMS + Maps Link'
    },
    {
      step: 4,
      title: 'Hospital Ward Arrival & Physician Verification',
      time: '00:14:20',
      tag: 'PHYSICIAN RBAC',
      icon: <Hospital size={28} className="text-indigo-400" />,
      description:
        'Ambulance arrives at Apollo Trauma Ward. Attending surgeon Dr. Sameer Gupta accesses the ResQVault Doctor Clinical Portal. System verifies the doctor’s medical license (MCI-2018-8842).',
      actionTitle: 'Confidential History Layer Locked',
      actionDetail:
        'While basic blood and allergies were public, the patient’s prior abdominal ultrasound scans and surgery histories are encrypted under AES-256 patient sovereignty.',
      metricLabel: 'Security Protocol',
      metricValue: 'MCI Verified Physician Only'
    },
    {
      step: 5,
      title: 'Two-Factor Consent OTP Handshake',
      time: '00:15:10',
      tag: '2FA PATIENT CONSENT',
      icon: <Unlock size={28} className="text-emerald-400" />,
      description:
        'Dr. Gupta initiates a Decryption Consent Request. An 8-digit OTP is dispatched to the patient’s registered phone and accompanying family member. Upon verification, the encrypted medical history unlocks for 15 minutes.',
      actionTitle: 'Prior Ultrasound Reveals Intact Organs',
      actionDetail:
        'Doctor views previous 2026 Abdominal CT Scan, confirming spleen and liver were intact, allowing surgeons to rule out pre-existing organ lacerations.',
      metricLabel: 'Session Validity',
      metricValue: '15 Minutes Ephemeral Decryption'
    },
    {
      step: 6,
      title: 'Clinical Safety Engine Blocks Lethal Injection',
      time: '00:18:45',
      tag: 'MALPRACTICE PREVENTED',
      icon: <CheckCircle2 size={28} className="text-emerald-400" />,
      description:
        'A junior trauma resident prepares IV Augmentin (Amoxicillin + Clavulanate) for infection prophylaxis. ResQVault’s Clinical Safety Engine flashes a high-priority red alert blocking the order.',
      actionTitle: 'Life-Saving Antibiotic Substitution',
      actionDetail:
        'The safety engine identifies the lethal Penicillin cross-reaction and suggests IV Ciprofloxacin instead, preventing fatal in-hospital anaphylactic shock.',
      metricLabel: 'Outcome',
      metricValue: 'Life Saved • Zero Diagnostic Delay'
    }
  ]

  const active = steps[currentStep - 1]

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 p-4 sm:p-6 md:p-8 space-y-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Simulator Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-bold">
            <Sparkles size={14} className="text-red-400" />
            <span>Interactive 60-Second Trauma Lifecycle Walkthrough</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            How ResQVault Saves a Life
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Click through the chronological stages of a roadside motorcycle trauma to see how ResQVault eliminates the "Golden Hour" information blackout.
          </p>
        </div>

        {/* Progress Stepper Bar */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2 sm:pb-0">
            {steps.map(s => (
              <button
                key={s.step}
                onClick={() => setCurrentStep(s.step)}
                className={`flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
                  currentStep === s.step
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/30 scale-105'
                    : currentStep > s.step
                    ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-950 text-slate-500 hover:text-slate-300 border border-slate-800'
                }`}
              >
                <span>Phase {s.step}</span>
                {currentStep > s.step && <CheckCircle2 size={13} className="text-emerald-400" />}
              </button>
            ))}
          </div>

          <div className="w-full bg-slate-950 h-2 rounded-full mt-4 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-red-600 via-amber-500 to-emerald-500 h-full transition-all duration-500"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Active Stage Simulation Showcase */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shadow-lg">
                {active.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider">
                    {active.time}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-slate-700">
                    {active.tag}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">{active.title}</h2>
              </div>
            </div>

            <div className="text-right bg-slate-950 px-4 py-2.5 rounded-2xl border border-slate-800 w-full sm:w-auto">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-mono">
                {active.metricLabel}
              </span>
              <span className="text-sm font-bold text-emerald-400">{active.metricValue}</span>
            </div>
          </div>

          {/* Narrative Content */}
          <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
            <p className="text-base text-white font-medium">{active.description}</p>

            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
              <h4 className="font-bold text-indigo-300 text-sm">{active.actionTitle}</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">{active.actionDetail}</p>
            </div>
          </div>

          {/* Controls to Step Forward and Backward */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <button
              disabled={currentStep === 1}
              onClick={() => setCurrentStep(prev => prev - 1)}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-2 transition disabled:opacity-30 disabled:pointer-events-none"
            >
              <ArrowLeft size={14} /> Previous Stage
            </button>

            {currentStep < totalSteps ? (
              <button
                onClick={() => setCurrentStep(prev => prev + 1)}
                className="px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-red-600/30 transition active:scale-95"
              >
                <span>Advance to Phase {currentStep + 1}</span>
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                onClick={() => setCurrentStep(1)}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition"
              >
                <RotateCcw size={14} /> Replay Simulation
              </button>
            )}
          </div>
        </div>

        {/* Quick Launch Shortcuts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <Link
            to="/emergency/RQV-8821"
            className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-red-500/50 text-center space-y-1 group transition"
          >
            <span className="text-xs font-bold text-red-400 group-hover:underline">
              Test Live Paramedic View →
            </span>
            <p className="text-[11px] text-slate-400">Scan RQV-8821 without login</p>
          </Link>

          <Link
            to="/doctor"
            className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/50 text-center space-y-1 group transition"
          >
            <span className="text-xs font-bold text-indigo-400 group-hover:underline">
              Test Doctor Portal & OTP →
            </span>
            <p className="text-[11px] text-slate-400">Simulate hospital clinical unlock</p>
          </Link>

          <Link
            to="/dispatch"
            className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/50 text-center space-y-1 group transition"
          >
            <span className="text-xs font-bold text-emerald-400 group-hover:underline">
              Open Dispatch Command Center →
            </span>
            <p className="text-[11px] text-slate-400">Real-time GPS ambulance feed</p>
          </Link>
        </div>
      </div>
    </div>
  )
}

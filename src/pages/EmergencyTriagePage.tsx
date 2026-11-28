import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  AlertTriangle,
  Heart,
  PhoneCall,
  MapPin,
  Volume2,
  Share2,
  Lock,
  ChevronRight,
  Copy,
  Check,
  Printer
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { playEmergencyAlertSound } from '../utils/soundEffects'
import { createDispatchBeaconBackend } from '../lib/api'

export default function EmergencyTriagePage() {
  const { patientId } = useParams()
  const { getPatientById, addAccessLog } = useApp()

  const currentPatient = getPatientById(patientId || 'RQV-8821')

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedHandover, setCopiedHandover] = useState(false)

  const handleCopyHandover = () => {
    const lat = coords?.lat || 30.7046
    const lng = coords?.lng || 76.7179
    const handoverSummary = `🚨 RESQVAULT EMERGENCY TRAUMA HANDOVER REPORT
--------------------------------------------------
PATIENT: ${currentPatient.name} (${currentPatient.age} Yrs, ${currentPatient.gender})
CASE ID: ${currentPatient.id}
BLOOD GROUP: ${currentPatient.bloodGroup} (Organ Donor: ${currentPatient.organDonor ? 'Opted In' : 'Standard'})

CRITICAL ALLERGIES:
${currentPatient.criticalAllergies.length > 0 ? currentPatient.criticalAllergies.map(a => `• ${a}`).join('\n') : '• No Known Drug Allergies (NKDA)'}

CHRONIC CONDITIONS:
${currentPatient.chronicConditions.length > 0 ? currentPatient.chronicConditions.map(c => `• ${c}`).join('\n') : '• None reported'}

EMERGENCY GUARDIAN (ICE):
${primaryContact ? `${primaryContact.name} (${primaryContact.relationship}) - ${primaryContact.phone}` : 'N/A'}

ROADSIDE GPS COORDINATES:
${lat}° N, ${lng}° E (https://maps.google.com/?q=${lat},${lng})

TIMESTAMP: ${new Date().toLocaleString()}
--------------------------------------------------
Authenticated via ResQVault Level-1 Public Triage Layer`

    navigator.clipboard.writeText(handoverSummary)
    setCopiedHandover(true)
    setTimeout(() => setCopiedHandover(false), 2500)
  }

  useEffect(() => {
    // 0. Play audible triage confirmation sound
    try {
      playEmergencyAlertSound()
    } catch (_e) {}

    // 1. Log emergency scan access
    addAccessLog(
      {
        doctorName: 'Emergency First Responder / Paramedic',
        doctorLicense: 'PUBLIC-SCAN',
        hospitalName: 'Roadside Trauma Triage Incident',
        timestamp: new Date().toLocaleString(),
        purpose: 'Emergency QR Triage Scan',
        verificationMethod: 'EMERGENCY_SCAN',
        status: 'ACTIVE'
      },
      currentPatient.id
    )

    // 2. Fetch native browser geolocation & register live telemetry beacon
    const handleRegisterBeacon = (lat: number, lng: number) => {
      setCoords({ lat, lng })
      createDispatchBeaconBackend({
        patientId: currentPatient.id,
        latitude: lat,
        longitude: lng,
        severity: currentPatient.criticalAllergies.length > 0 ? 'CRITICAL' : 'HIGH',
        allocatedUnit: 'ALS Unit 108-Alpha'
      }).catch(() => {})
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const lat = Number(pos.coords.latitude.toFixed(4))
          const lng = Number(pos.coords.longitude.toFixed(4))
          handleRegisterBeacon(lat, lng)
        },
        _err => {
          handleRegisterBeacon(30.7046, 76.7179)
        }
      )
    } else {
      handleRegisterBeacon(30.7046, 76.7179)
    }
  }, [currentPatient.id])

  // Native Web Speech API for Hands-Free Paramedic Audio
  const handleSpeakVitals = () => {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported in this browser.')
      return
    }

    window.speechSynthesis.cancel()

    const textToSpeak = `Emergency Trauma Alert. Patient: ${currentPatient.name}. Blood Group: ${
      currentPatient.bloodGroup
    }. ${
      currentPatient.criticalAllergies.length > 0
        ? `Lethal drug allergies: ${currentPatient.criticalAllergies.join(', ')}.`
        : 'No known drug allergies.'
    } ${
      currentPatient.chronicConditions.length > 0
        ? `Chronic conditions: ${currentPatient.chronicConditions.join(', ')}.`
        : ''
    } Organ Donor Status: ${currentPatient.organDonor ? 'Opted In' : 'Standard'}.`

    const utterance = new SpeechSynthesisUtterance(textToSpeak)
    utterance.rate = 0.95
    utterance.pitch = 1.0

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    window.speechSynthesis.speak(utterance)
  }

  const primaryContact =
    currentPatient.emergencyContacts.find(c => c.isPrimary) ||
    currentPatient.emergencyContacts[0]

  const handleShareIncident = () => {
    const lat = coords?.lat || 30.7046
    const lng = coords?.lng || 76.7179
    const shareMessage = `🚨 RESQVAULT TRAUMA ALERT: Patient ${currentPatient.name} (Blood: ${
      currentPatient.bloodGroup
    }, ID: ${currentPatient.id}). Allergies: ${currentPatient.criticalAllergies.join(
      ', '
    )}. Incident GPS: https://maps.google.com/?q=${lat},${lng}. Live Record: ${
      window.location.href
    }`

    if (navigator.share) {
      navigator.share({
        title: `Emergency Trauma: ${currentPatient.name}`,
        text: shareMessage,
        url: window.location.href
      }).catch(() => {})
    } else {
      navigator.clipboard.writeText(shareMessage)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2500)
    }
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col justify-start p-4 sm:p-6 md:p-8 font-sans">
      <div className="max-w-2xl mx-auto w-full space-y-4">
        {/* Context / Workflow Explanation Banner */}
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
          <div className="flex items-start sm:items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping mt-1 sm:mt-0 flex-shrink-0" />
            <p className="text-[11px] leading-relaxed">
              <strong className="text-white">Paramedic Live View:</strong> This zero-login triage screen resolves in under 2 seconds when any phone camera scans the physical QR card on the victim's helmet, wallet, or bike decal.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="self-start sm:self-center flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 underline underline-offset-2 flex-shrink-0"
          >
            <span>Create Your QR</span>
            <ChevronRight size={12} />
          </Link>
        </div>

        {/* Clean Emergency Status Badge */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            <span className="uppercase tracking-wider font-bold text-white">Emergency Roadside Triage</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800 font-bold">
            Zero-Login Access
          </span>
        </div>

        {/* The Main High-Impact Trauma Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          {/* Top Section: Blood Group + Name */}
          <div className="p-6 bg-slate-900 border-b border-slate-800 flex items-center gap-5">
            {/* Big High-Visibility Red Blood Group */}
            <div className="w-24 h-24 rounded-2xl bg-red-600 flex flex-col items-center justify-center text-center flex-shrink-0 shadow-lg">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-200">Blood</span>
              <span className="text-4xl font-black text-white leading-none my-1">{currentPatient.bloodGroup}</span>
              <span className="text-[9px] font-semibold text-red-100 flex items-center gap-0.5">
                <Heart size={10} fill="currentColor" /> {currentPatient.organDonor ? 'Donor' : 'Standard'}
              </span>
            </div>

            {/* Patient Name & Demographics */}
            <div className="space-y-1">
              <span className="text-[11px] font-mono text-slate-400">Case ID: {currentPatient.id}</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{currentPatient.name}</h1>
              <p className="text-xs text-slate-300">
                {currentPatient.age} Yrs • {currentPatient.gender} • National Health Registry Active
              </p>
            </div>
          </div>

          {/* 1-Tap Call Emergency Guardian Button (Prominent & Green) */}
          {primaryContact && (
            <div className="p-4 bg-slate-950 border-b border-slate-800">
              <a
                href={`tel:${primaryContact.phone.replace(/[^0-9+]/g, '')}`}
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-colors shadow-md"
              >
                <PhoneCall size={18} />
                <span>Call Primary Guardian ({primaryContact.relationship} - {primaryContact.name}): {primaryContact.phone}</span>
              </a>
            </div>
          )}

          {/* Critical Lethal Allergies Alert (High Priority Red Flag) */}
          <div className="p-5 border-b border-slate-800 bg-red-950/20">
            <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase tracking-wider mb-2.5">
              <AlertTriangle size={16} />
              <span>Critical Drug & Medical Allergies</span>
            </div>

            {currentPatient.criticalAllergies.length > 0 ? (
              <div className="space-y-1.5">
                {currentPatient.criticalAllergies.map((allergy, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-red-950/60 border border-red-800/80 text-red-200 text-xs font-bold flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                    <span>{allergy}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-slate-400 font-medium">No Known Drug Allergies (NKDA)</div>
            )}
          </div>

          {/* Medical Conditions & Active Prescriptions */}
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-800 bg-slate-900/60 text-xs">
            <div>
              <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px] mb-2">
                Chronic Medical Conditions
              </span>
              <ul className="space-y-1.5 text-slate-200">
                {currentPatient.chronicConditions.map((c, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px] mb-2">
                Daily Maintenance Medications
              </span>
              <ul className="space-y-1.5 text-slate-200">
                {currentPatient.currentMedications.map((m, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Compact First Responder Action Tools */}
          <div className="p-4 bg-slate-950 flex flex-wrap items-center justify-between gap-3 text-xs">
            <button
              onClick={handleSpeakVitals}
              className={`px-3 py-2 rounded-lg border font-semibold flex items-center gap-1.5 transition-colors ${
                isSpeaking ? 'bg-amber-600 text-white border-amber-500' : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Volume2 size={15} className={isSpeaking ? 'animate-bounce' : 'text-amber-400'} />
              <span>{isSpeaking ? 'Speaking Vitals...' : 'Voice Readout'}</span>
            </button>

            <a
              href={`https://maps.google.com/?q=${coords?.lat || 30.7046},${coords?.lng || 76.7179}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors"
            >
              <MapPin size={15} className="text-red-400" />
              <span>Incident GPS: {coords?.lat || 30.7046}° N, {coords?.lng || 76.7179}° E</span>
            </a>

            <button
              onClick={handleCopyHandover}
              className={`px-3 py-2 rounded-lg border font-semibold flex items-center gap-1.5 transition-colors ${
                copiedHandover
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
              title="Copy structured SBAR handover summary to clipboard for ER receiving desk"
            >
              {copiedHandover ? <Check size={15} className="text-white" /> : <Copy size={15} className="text-indigo-400" />}
              <span>{copiedHandover ? 'Handover Copied!' : 'Copy EMT Handover'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors"
              title="Print roadside triage bedside intake sheet"
            >
              <Printer size={15} className="text-slate-400" />
              <span>Print Slip</span>
            </button>

            <button
              onClick={handleShareIncident}
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors"
            >
              <Share2 size={15} className="text-sky-400" />
              <span>{copiedLink ? 'Copied Link!' : 'Share WhatsApp'}</span>
            </button>
          </div>
        </div>

        {/* Hospital Attending Physician Notice */}
        <div className="p-3.5 bg-slate-900/50 border border-slate-800 rounded-xl flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Lock size={14} className="text-slate-500" />
            <span>Full surgical logs and diagnostic CT scans are protected under patient consent.</span>
          </div>
          <Link to="/doctor" className="text-sky-400 font-bold hover:underline flex items-center gap-1">
            Doctor Login <ChevronRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  )
}

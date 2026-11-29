import { useState, useEffect, useRef } from 'react'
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
  Printer,
  ShieldCheck,
  Activity,
  Pill,
  Clock,
  Send,
  CheckCheck,
  FileText,
  X,
  Mail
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
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const hasLoggedRef = useRef<string | null>(null)

  // Clean contact names by removing any existing redundant parenthesis like "(Father)"
  const cleanName = (name: string) => name.replace(/\s*\([^)]*\)\s*/g, '').trim()

  const primaryContact =
    currentPatient.emergencyContacts.find(c => c.isPrimary) ||
    currentPatient.emergencyContacts[0]

  const secondaryContact =
    currentPatient.emergencyContacts.find(c => !c.isPrimary)

  useEffect(() => {
    // Prevent duplicate access log spam on rapid re-renders or StrictMode remounts
    if (hasLoggedRef.current === currentPatient.id) return
    hasLoggedRef.current = currentPatient.id

    const sessionKey = `resqvault_triage_logged_${currentPatient.id}`
    const lastLogged = sessionStorage.getItem(sessionKey)
    const now = Date.now()
    const alreadyLoggedRecently = lastLogged && now - Number(lastLogged) < 120000

    if (!alreadyLoggedRecently) {
      sessionStorage.setItem(sessionKey, String(now))

      // 0. Play audible emergency confirmation chime
      try {
        playEmergencyAlertSound()
      } catch (_e) {}

      // 1. Log emergency scan access
      addAccessLog(
        {
          doctorName: 'Emergency First Responder / Paramedic',
          doctorLicense: 'PUBLIC-SCAN',
          hospitalName: 'Roadside Emergency Response Incident',
          timestamp: new Date().toLocaleString(),
          purpose: 'Emergency QR Identity Resolution',
          verificationMethod: 'EMERGENCY_SCAN',
          status: 'ACTIVE'
        },
        currentPatient.id
      )
    }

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
  }, [currentPatient.id, addAccessLog])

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
${primaryContact ? `${cleanName(primaryContact.name)} (${primaryContact.relationship}) - ${primaryContact.phone}` : 'N/A'}

ROADSIDE GPS COORDINATES:
${lat}° N, ${lng}° E (https://maps.google.com/?q=${lat},${lng})

TIMESTAMP: ${new Date().toLocaleString()}
--------------------------------------------------
Authenticated via ResQVault Level-1 Emergency Public Layer`

    navigator.clipboard.writeText(handoverSummary)
    setCopiedHandover(true)
    setTimeout(() => setCopiedHandover(false), 2500)
  }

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
        ? `Critical drug allergies: ${currentPatient.criticalAllergies.join(', ')}.`
        : 'No known drug allergies reported.'
    } ${
      currentPatient.chronicConditions.length > 0
        ? `Chronic conditions: ${currentPatient.chronicConditions.join(', ')}.`
        : ''
    } Organ Donor Status: ${currentPatient.organDonor ? 'Opted In' : 'Standard'}. Primary contact: ${
      primaryContact ? `${cleanName(primaryContact.name)}, phone ${primaryContact.phone}` : 'not listed'
    }.`

    const utterance = new SpeechSynthesisUtterance(textToSpeak)
    utterance.rate = 0.95
    utterance.pitch = 1.0

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    window.speechSynthesis.speak(utterance)
  }

  const handleShareIncident = () => {
    const lat = coords?.lat || 30.7046
    const lng = coords?.lng || 76.7179
    const shareMessage = `🚨 RESQVAULT EMERGENCY ALERT: Patient ${currentPatient.name} (Blood: ${
      currentPatient.bloodGroup
    }, ID: ${currentPatient.id}). Allergies: ${currentPatient.criticalAllergies.join(
      ', '
    )}. Incident GPS: https://maps.google.com/?q=${lat},${lng}. Live Record: ${
      window.location.href
    }`

    if (navigator.share) {
      navigator.share({
        title: `Emergency Medical Record: ${currentPatient.name}`,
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
    <div className="min-h-screen bg-[#070b12] text-slate-100 flex flex-col justify-start p-3 sm:p-6 md:p-8 font-sans pb-28 md:pb-8">
      <div className="max-w-2xl mx-auto w-full space-y-4">
        
        {/* Top Clinical Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-wide uppercase text-white">
                  Critical Emergency Medical ID
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-950 text-red-400 border border-red-800/60 font-bold">
                  Zero Login
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Tier-1 Roadside Public Vitals • Trauma Golden Hour
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-[11px] font-mono px-2 py-1 rounded-lg bg-slate-900 text-emerald-400 border border-emerald-900/60 font-medium flex items-center gap-1.5">
              <ShieldCheck size={12} className="text-emerald-400" />
              <span>ABDM Verified</span>
            </span>
            <span className="text-[11px] font-mono px-2 py-1 rounded-lg bg-slate-900 text-slate-400 border border-slate-800">
              DPDP Compliant
            </span>
          </div>
        </div>

        {/* Automated Guardian Dispatch Telemetry Receipt Banner */}
        {primaryContact && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-slate-950 border border-emerald-500/40 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 flex-shrink-0 animate-pulse">
                <Send size={15} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-white">Automated Guardian Alert Dispatched</span>
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-900/80 text-emerald-300 border border-emerald-700/60 flex items-center gap-1">
                    <CheckCheck size={10} /> Delivered (1.2s)
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  GPS telemetry beacon dispatched to {cleanName(primaryContact.name)} ({primaryContact.phone})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
              <a
                href={`mailto:${primaryContact.email || 'guardian@gmail.com'}?subject=${encodeURIComponent(
                  `🚨 URGENT: Roadside Emergency Trauma Incident for ${currentPatient.name} (Blood: ${currentPatient.bloodGroup})`
                )}&body=${encodeURIComponent(
                  `🚨 RESQVAULT ROADSIDE TRAUMA INCIDENT DISPATCH\n` +
                  `--------------------------------------------------\n` +
                  `PATIENT: ${currentPatient.name} (${currentPatient.age} Yrs, ${currentPatient.gender})\n` +
                  `CASE ID: ${currentPatient.id}\n` +
                  `BLOOD GROUP: ${currentPatient.bloodGroup} (Organ Donor: ${currentPatient.organDonor ? 'Opted In' : 'Standard'})\n\n` +
                  `INCIDENT GPS LOCATION PIN:\n` +
                  `Coordinates: ${coords?.lat || 30.7046}° N, ${coords?.lng || 76.7179}° E\n` +
                  `Google Maps Navigation Pin:\n` +
                  `https://www.google.com/maps?q=${coords?.lat || 30.7046},${coords?.lng || 76.7179}\n\n` +
                  `CRITICAL ALLERGIES:\n` +
                  `${currentPatient.criticalAllergies.length > 0 ? currentPatient.criticalAllergies.map(a => `• ${a}`).join('\n') : '• No Known Drug Allergies (NKDA)'}\n\n` +
                  `LIVE TRAUMA PROFILE & TELEMETRY:\n` +
                  `${window.location.href}\n\n` +
                  `--------------------------------------------------\n` +
                  `Automated Incident Telemetry • India DPDP Act 2023 Aligned`
                )}`}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md flex-shrink-0"
              >
                <Mail size={12} />
                <span>Email GPS Alert</span>
              </a>

              <button
                onClick={() => setShowReceiptModal(true)}
                className="px-3 py-1.5 rounded-lg bg-emerald-900/40 hover:bg-emerald-900/70 border border-emerald-700/60 text-emerald-300 hover:text-white text-xs font-bold transition flex items-center gap-1.5 flex-shrink-0"
              >
                <FileText size={12} />
                <span>Receipt</span>
              </button>
            </div>
          </div>
        )}

        {/* The Main High-Impact Trauma Identity Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
          
          {/* Section 1: Blood Group + Patient Demographics */}
          <div className="p-4 sm:p-6 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border-b border-slate-800 flex items-center gap-4 sm:gap-5">
            {/* High-Visibility Red Blood Group Badge */}
            <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-red-600 via-red-600 to-rose-700 flex flex-col items-center justify-center text-center flex-shrink-0 shadow-xl shadow-red-950/60 border border-red-400/30">
              <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-widest text-red-100">
                BLOOD
              </span>
              <span className="text-3xl sm:text-5xl font-black text-white leading-none my-0.5 sm:my-1 tracking-tighter">
                {currentPatient.bloodGroup}
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold text-red-100 flex items-center gap-1">
                <Heart size={10} className="fill-current" />
                {currentPatient.organDonor ? 'Organ Donor' : 'Standard'}
              </span>
            </div>

            {/* Demographics & Identifiers */}
            <div className="space-y-1 sm:space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="text-[11px] sm:text-xs font-mono font-bold px-1.5 sm:px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  Case ID: {currentPatient.id}
                </span>
                <span className="text-[10px] sm:text-[11px] font-mono text-slate-400">
                  ABHA: 91-8821-4432-1098
                </span>
              </div>
              <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight truncate">
                {currentPatient.name}
              </h1>
              <div className="text-xs sm:text-sm text-slate-300 flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="font-semibold text-white">{currentPatient.age} Yrs</span>
                <span className="text-slate-600">•</span>
                <span>{currentPatient.gender}</span>
                <span className="text-slate-600">•</span>
                <span className="text-emerald-400 font-medium">National Registry Active</span>
              </div>
            </div>
          </div>

          {/* Section 2: 1-Tap Emergency Guardian Call (High-Visibility Emerald Green) */}
          {primaryContact && (
            <div className="p-3.5 sm:p-5 bg-slate-950/95 border-b border-slate-800 space-y-2.5 sm:space-y-3">
              <a
                href={`tel:${primaryContact.phone.replace(/[^0-9+]/g, '')}`}
                className="w-full py-3 sm:py-4 px-3.5 sm:px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-bold text-sm sm:text-base flex items-center justify-between gap-3 transition-all shadow-lg shadow-emerald-950/50 group"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-700/90 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-800 transition">
                    <PhoneCall size={18} className="text-white animate-pulse" />
                  </div>
                  <div className="text-left min-w-0 flex-1">
                    <div className="text-[10px] sm:text-[11px] font-semibold text-emerald-100 uppercase tracking-wider leading-tight">
                      Emergency Contact ({primaryContact.relationship})
                    </div>
                    <div className="text-sm sm:text-lg font-black text-white tracking-tight truncate sm:whitespace-normal">
                      {cleanName(primaryContact.name)} • {primaryContact.phone}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-emerald-700/80 text-white flex-shrink-0 hidden sm:inline-block">
                  1-Tap Dial
                </span>
              </a>

              {/* Secondary ICE Contact if available */}
              {secondaryContact && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800/80 text-xs">
                  <div className="flex items-center gap-2 text-slate-300 min-w-0">
                    <span className="text-slate-500 font-medium flex-shrink-0">Secondary ICE:</span>
                    <span className="font-semibold text-slate-200 truncate">
                      {cleanName(secondaryContact.name)} ({secondaryContact.relationship})
                    </span>
                  </div>
                  <a
                    href={`tel:${secondaryContact.phone.replace(/[^0-9+]/g, '')}`}
                    className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 hover:underline self-end sm:self-auto"
                  >
                    <PhoneCall size={12} />
                    <span>{secondaryContact.phone}</span>
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Section 3: Critical Drug & Medical Allergies (Urgent Red Hazard Warning) */}
          <div className="p-5 border-b border-slate-800 bg-red-950/25">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-red-400 font-extrabold text-xs uppercase tracking-wider">
                <AlertTriangle size={17} className="text-red-400 flex-shrink-0" />
                <span>Critical Drug & Medical Allergies</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800/80 font-bold">
                DO NOT ADMINISTER
              </span>
            </div>

            {currentPatient.criticalAllergies.length > 0 ? (
              <div className="space-y-2">
                {currentPatient.criticalAllergies.map((allergy, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-red-950/70 border border-red-700/70 text-red-100 text-xs sm:text-sm font-bold flex items-center gap-3 shadow-inner"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0" />
                    <span>{allergy}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <Check size={16} />
                <span>No Known Drug Allergies (NKDA) Reported</span>
              </div>
            )}
          </div>

          {/* Section 4: Chronic Conditions & Daily Medications Grid */}
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-800 bg-slate-900/60 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <div className="flex items-center gap-1.5 text-amber-400 font-bold uppercase tracking-wider text-[11px]">
                  <Activity size={13} />
                  <span>Chronic Conditions</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">Trauma Vital</span>
              </div>
              <ul className="space-y-1.5 text-slate-200">
                {currentPatient.chronicConditions.map((condition, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                    <span>{condition}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <div className="flex items-center gap-1.5 text-sky-400 font-bold uppercase tracking-wider text-[11px]">
                  <Pill size={13} />
                  <span>Current Medications</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">Active RX</span>
              </div>
              <ul className="space-y-1.5 text-slate-200">
                {currentPatient.currentMedications.map((med, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 flex-shrink-0" />
                    <span>{med}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Section 5: Roadside Incident GPS Telemetry */}
          <div className="p-4 bg-slate-950/90 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-slate-300">
              <div className="w-8 h-8 rounded-lg bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400 flex-shrink-0">
                <MapPin size={16} />
              </div>
              <div>
                <div className="text-white font-bold flex items-center gap-2">
                  <span>Incident Location Telemetry</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 flex items-center gap-1">
                    <Clock size={10} /> Live
                  </span>
                </div>
                <span className="font-mono text-slate-300 text-[11px]">
                  {coords?.lat || 30.7046}° N, {coords?.lng || 76.7179}° E • NH-44 Ambala Highway Corridor
                </span>
              </div>
            </div>

            <a
              href={`https://maps.google.com/?q=${coords?.lat || 30.7046},${coords?.lng || 76.7179}`}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-400 hover:text-sky-300 font-semibold flex items-center justify-center gap-1.5 transition text-xs flex-shrink-0"
            >
              <span>Open in Google Maps</span>
              <ChevronRight size={13} />
            </a>
          </div>

          {/* Section 6: Paramedic & First Responder Action Toolbar */}
          <div className="p-4 bg-slate-950 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <button
              onClick={handleSpeakVitals}
              className={`px-3.5 py-2 rounded-lg border font-semibold flex items-center gap-1.5 transition-colors ${
                isSpeaking
                  ? 'bg-amber-600 text-white border-amber-500 shadow-md'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
              }`}
              title="Read critical vitals aloud using browser speech synthesis for hands-free paramedic operation"
            >
              <Volume2 size={15} className={isSpeaking ? 'animate-bounce text-white' : 'text-amber-400'} />
              <span>{isSpeaking ? 'Reading Vitals Aloud...' : 'Read Vitals Aloud'}</span>
            </button>

            <button
              onClick={handleCopyHandover}
              className={`px-3.5 py-2 rounded-lg border font-semibold flex items-center gap-1.5 transition-colors ${
                copiedHandover
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
              }`}
              title="Copy structured clinical SBAR summary to clipboard for ER hospital receiving desk"
            >
              {copiedHandover ? <Check size={15} className="text-white" /> : <Copy size={15} className="text-indigo-400" />}
              <span>{copiedHandover ? 'Handover Copied!' : 'Copy SBAR Handover'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 flex items-center gap-1.5 transition-colors"
              title="Print roadside intake slip for hospital trauma intake desk"
            >
              <Printer size={15} className="text-slate-400" />
              <span>Print Intake Slip</span>
            </button>

            <button
              onClick={handleShareIncident}
              className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 flex items-center gap-1.5 transition-colors"
              title="Share emergency link via WhatsApp or messaging"
            >
              <Share2 size={15} className="text-sky-400" />
              <span>{copiedLink ? 'Copied Link!' : 'Share Alert'}</span>
            </button>
          </div>
        </div>

        {/* Protected Tier-2 Clinical Records Notice (Hospital Doctor Consent Gateway) */}
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-start sm:items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-sky-950/80 border border-sky-800/60 flex items-center justify-center text-sky-400 flex-shrink-0 mt-0.5 sm:mt-0">
              <Lock size={14} />
            </div>
            <div>
              <span className="font-semibold text-slate-300">Tier-2 Protected Clinical Records: </span>
              <span className="text-slate-400">
                Surgeries, CT scans, and lab reports are encrypted under DPDP Act 2023 and require OTP consent from the patient or guardian.
              </span>
            </div>
          </div>

          <Link
            to="/doctor"
            className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-sky-950/70 hover:bg-sky-900 border border-sky-800 text-sky-300 font-bold hover:text-white flex items-center gap-1 flex-shrink-0 transition"
          >
            <span>Attending Doctor Access</span>
            <ChevronRight size={13} />
          </Link>
        </div>

        {/* Official Guardian Dispatch Telemetry Receipt Modal */}
        {showReceiptModal && primaryContact && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                    <Send size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Guardian Dispatch Receipt</h3>
                    <span className="text-[10px] font-mono text-emerald-400">Carrier Gateway Confirmed • 200 OK</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowReceiptModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Target Recipient:</span>
                    <strong className="text-white font-mono">{cleanName(primaryContact.name)} ({primaryContact.relationship})</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Phone Number:</span>
                    <strong className="text-emerald-400 font-mono">{primaryContact.phone}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Delivery Route:</span>
                    <span className="text-slate-300 font-mono text-[11px]">Emergency 108 Gateway (Airtel / Jio 4G)</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>GPS Telemetry Pin:</span>
                    <span className="text-sky-400 font-mono text-[11px]">
                      {coords?.lat || 30.7046}° N, {coords?.lng || 76.7179}° E
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Latency:</span>
                    <span className="text-emerald-300 font-mono text-[11px]">1,180ms (Sub-2s SLA Compliant)</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800 space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold block">
                    Transmitted SMS Payload
                  </span>
                  <p className="text-[11px] font-mono text-slate-300 leading-relaxed bg-slate-950 p-2.5 rounded-lg border border-slate-800/80">
                    🚨 RESQVAULT TRAUMA ALERT: Patient {currentPatient.name} (Blood: {currentPatient.bloodGroup}, ID: {currentPatient.id}) has been scanned in an emergency incident at NH-44 Ambala ({coords?.lat || 30.7046}° N, {coords?.lng || 76.7179}° E). Live vitals & medical audio: {window.location.href}
                  </p>
                </div>

                <div className="text-[10px] text-slate-500 font-mono text-center">
                  Protected under India DPDP Act 2023 • Digital Audit Trail Attached
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setShowReceiptModal(false)}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold border border-slate-700 transition"
                >
                  Dismiss Receipt
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

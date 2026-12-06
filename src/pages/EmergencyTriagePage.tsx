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
  ShieldCheck,
  Activity,
  Pill,
  Send,
  Mail,
  MessageCircle,
  Navigation,
  Radio,
  RotateCw
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { playEmergencyAlertSound } from '../utils/soundEffects'
import { createDispatchBeaconBackend } from '../lib/api'

export default function EmergencyTriagePage() {
  const { patientId } = useParams()
  const { getPatientById, addAccessLog } = useApp()

  const currentPatient = getPatientById(patientId || 'RQV-8821')

  const HYDERABAD_DEFAULT = { lat: 17.3841, lng: 78.4564 }

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [locationName, setLocationName] = useState<string>('Detecting Live Location...')
  const [locationSource, setLocationSource] = useState<'GPS' | 'IP' | 'DEFAULT'>('IP')
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null)
  const [geoNotice, setGeoNotice] = useState<string | null>(null)
  const [isRefreshingGeo, setIsRefreshingGeo] = useState<boolean>(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedHandover, setCopiedHandover] = useState(false)
  const [dispatchedNotice, setDispatchedNotice] = useState(false)
  const hasLoggedRef = useRef<string | null>(null)

  // Clean contact names by removing any existing redundant parenthesis like "(Father)"
  const cleanName = (name: string) => name.replace(/\s*\([^)]*\)\s*/g, '').trim()

  const primaryContact =
    currentPatient.emergencyContacts.find(c => c.isPrimary) ||
    currentPatient.emergencyContacts[0]

  const secondaryContact =
    currentPatient.emergencyContacts.find(c => !c.isPrimary)

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
      )
      if (res.ok) {
        const data = await res.json()
        if (data && (data.locality || data.city)) {
          const parts = [data.locality, data.city, data.principalSubdivision].filter(Boolean)
          return parts.join(', ')
        }
      }
    } catch (_e) {}
    return null
  }

  const handleRegisterBeacon = (lat: number, lng: number, resolvedLoc?: string) => {
    setCoords({ lat, lng })
    createDispatchBeaconBackend({
      patientId: currentPatient.id,
      latitude: lat,
      longitude: lng,
      severity: currentPatient.criticalAllergies.length > 0 ? 'CRITICAL' : 'HIGH',
      allocatedUnit: 'ALS Unit 108-Alpha'
    }).catch(() => {})

    // Deduplicate emergency scan audit logs per patient (15-min cooldown) to prevent refresh clutter
    const auditKey = `resqvault_scan_audit_${currentPatient.id}`
    const lastAudit = localStorage.getItem(auditKey)
    const now = Date.now()
    if (!lastAudit || now - Number(lastAudit) > 900000) {
      localStorage.setItem(auditKey, String(now))
      addAccessLog(
        {
          doctorName: 'Public Roadside QR Scan',
          doctorLicense: 'TIER-1 • ZERO-LOGIN',
          hospitalName: `${resolvedLoc || 'Roadside GPS Telemetry'} (${lat.toFixed(4)}°, ${lng.toFixed(4)}°)`,
          timestamp: new Date().toLocaleString(),
          purpose: 'Golden Hour Triage Vitals Resolved (Blood & ICE)',
          verificationMethod: 'EMERGENCY_SCAN',
          status: 'ACTIVE'
        },
        currentPatient.id
      )
    }
  }

  const queryDevicePosition = (highAccuracy: boolean, timeoutMs: number, maxAgeMs: number) =>
    new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: highAccuracy,
        timeout: timeoutMs,
        maximumAge: maxAgeMs
      })
    })

  const acquireBrowserLocation = async (timeoutMs = 12000): Promise<{ lat: number; lng: number; acc: number } | null> => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return null
    try {
      const pos = await queryDevicePosition(true, timeoutMs, 10000)
      return {
        lat: Number(pos.coords.latitude.toFixed(6)),
        lng: Number(pos.coords.longitude.toFixed(6)),
        acc: Math.round(pos.coords.accuracy)
      }
    } catch (err: any) {
      // If user explicitly blocked permission (code 1), skip redundant retry
      if (err && err.code === 1) throw err
      // Indoors, high-accuracy satellite lock may time out; try fast Wi-Fi/Cell browser triangulation (~20-200m)
      try {
        const netPos = await queryDevicePosition(false, 8000, 60000)
        return {
          lat: Number(netPos.coords.latitude.toFixed(6)),
          lng: Number(netPos.coords.longitude.toFixed(6)),
          acc: Math.round(netPos.coords.accuracy)
        }
      } catch (err2) {
        throw err2
      }
    }
  }

  const detectLocation = async () => {
    // 1. Try Browser Geolocation (High-Accuracy GPS -> Wi-Fi/Cell Triangulation)
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      try {
        const fix = await acquireBrowserLocation(12000)
        if (fix) {
          setGpsAccuracy(fix.acc)
          setLocationSource('GPS')
          const detailedLoc = await reverseGeocode(fix.lat, fix.lng)
          const finalLabel = detailedLoc || (fix.acc <= 100 ? 'Live Device GPS Fix' : 'Live Wi-Fi/Cell Device Fix')
          setLocationName(finalLabel)
          handleRegisterBeacon(fix.lat, fix.lng, finalLabel)
          return
        }
      } catch (geoErr: any) {
        if (geoErr && geoErr.code === 1) {
          setGeoNotice('⚠️ Location permission denied. Enable browser Location for exact street pin (currently using ISP tower estimate).')
        }
      }
    }

    // 2. Real Physical IP Geolocation (Approximate ISP Hub — only if browser GPS denied/unavailable)
    try {
      const res = await fetch('https://ipwho.is/')
      if (res.ok) {
        const data = await res.json()
        if (data && data.latitude && data.longitude) {
          const lat = Number(data.latitude.toFixed(4))
          const lng = Number(data.longitude.toFixed(4))
          const city = data.city ? `${data.city}, ${data.region || 'India'}` : 'Approximate ISP Location'
          setLocationSource('IP')
          setLocationName(city)
          handleRegisterBeacon(lat, lng, city)
          return
        }
      }
    } catch (_ipErr) {}

    // 3. Secondary IP Geolocation fallback
    try {
      const res2 = await fetch('https://ipapi.co/json/')
      if (res2.ok) {
        const data2 = await res2.json()
        if (data2 && data2.latitude && data2.longitude) {
          const lat = Number(data2.latitude.toFixed(4))
          const lng = Number(data2.longitude.toFixed(4))
          const city2 = data2.city ? `${data2.city}, ${data2.region || 'India'}` : 'Approximate ISP Location'
          setLocationSource('IP')
          setLocationName(city2)
          handleRegisterBeacon(lat, lng, city2)
          return
        }
      }
    } catch (_ipErr2) {}

    // 4. Default to Hyderabad
    setLocationSource('DEFAULT')
    setLocationName('Hyderabad, Telangana')
    handleRegisterBeacon(HYDERABAD_DEFAULT.lat, HYDERABAD_DEFAULT.lng, 'Hyderabad, Telangana')
  }

  const refreshGeolocation = async () => {
    setIsRefreshingGeo(true)
    setGeoNotice(null)
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      try {
        const fix = await acquireBrowserLocation(12000)
        if (fix) {
          setCoords({ lat: fix.lat, lng: fix.lng })
          setGpsAccuracy(fix.acc)
          setLocationSource('GPS')
          const detailedLoc = await reverseGeocode(fix.lat, fix.lng)
          setLocationName(detailedLoc || (fix.acc <= 100 ? 'Live Device GPS Fix' : 'Live Wi-Fi/Cell Device Fix'))
          setGeoNotice(`🎯 Live Location Locked! Accuracy: ±${fix.acc}m`)
          setTimeout(() => setGeoNotice(null), 5000)
          setIsRefreshingGeo(false)
          return { lat: fix.lat, lng: fix.lng }
        }
      } catch (err: any) {
        if (err && err.code === 1) {
          setGeoNotice('⚠️ Location permission blocked in browser. Allow Location in address bar / phone Settings -> Site Settings.')
          setTimeout(() => setGeoNotice(null), 7000)
        }
      }
    }

    try {
      const res = await fetch('https://ipwho.is/')
      if (res.ok) {
        const data = await res.json()
        if (data && data.latitude && data.longitude) {
          const lat = Number(data.latitude.toFixed(4))
          const lng = Number(data.longitude.toFixed(4))
          setCoords({ lat, lng })
          setLocationSource('IP')
          setLocationName(data.city ? `${data.city}, ${data.region || 'India'}` : 'Approximate ISP Location')
        }
      }
    } catch (_e) {}
    setIsRefreshingGeo(false)
    return null
  }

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
    }

    // 2. Fetch live real-time location (also records geo-tagged Tier-1 scan audit)
    detectLocation()

    // 3. Keep watchPosition active briefly to lock sharper GPS fix automatically if initial fix was coarse/IP
    let watchId: number | null = null
    let stopTimer: ReturnType<typeof setTimeout> | null = null
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        async pos => {
          const lat = Number(pos.coords.latitude.toFixed(6))
          const lng = Number(pos.coords.longitude.toFixed(6))
          const acc = Math.round(pos.coords.accuracy)
          setCoords({ lat, lng })
          setGpsAccuracy(acc)
          setLocationSource('GPS')
          const detailedLoc = await reverseGeocode(lat, lng)
          setLocationName(detailedLoc || (acc <= 100 ? 'Live Device GPS Fix' : 'Live Wi-Fi/Cell Device Fix'))
          if (acc <= 50 && watchId !== null) {
            navigator.geolocation.clearWatch(watchId)
            watchId = null
          }
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
      )
      stopTimer = setTimeout(() => {
        if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
          navigator.geolocation.clearWatch(watchId)
          watchId = null
        }
      }, 20000)
    }

    return () => {
      if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId)
      }
      if (stopTimer) clearTimeout(stopTimer)
    }
  }, [currentPatient.id])

  const getWhatsAppUrl = (overrideCoords?: { lat: number; lng: number } | null) => {
    if (!primaryContact?.phone) return '#'
    const cleanPhone = primaryContact.phone.replace(/[^0-9]/g, '')
    const phoneWithCountry = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone

    const lat = overrideCoords?.lat ?? coords?.lat ?? HYDERABAD_DEFAULT.lat
    const lng = overrideCoords?.lng ?? coords?.lng ?? HYDERABAD_DEFAULT.lng

    const text = `🚨 *RESQVAULT EMERGENCY TRAUMA SOS* 🚨\n\n` +
      `*Patient:* ${currentPatient.name} (${currentPatient.age} Yrs, ${currentPatient.gender})\n` +
      `*Blood Group:* ${currentPatient.bloodGroup} | *Case ID:* ${currentPatient.id}\n` +
      `⚠️ *Status:* Roadside Emergency Incident Scanned!\n\n` +
      `📍 *LIVE INCIDENT GPS LOCATION:*\n` +
      `https://www.google.com/maps?q=${lat},${lng}\n\n` +
      `📋 *LIVE TRAUMA MEDICAL RECORD:*\n` +
      `${window.location.origin}/emergency/${currentPatient.id}\n\n` +
      `⚠️ *Critical Allergies:* ${currentPatient.criticalAllergies.length > 0 ? currentPatient.criticalAllergies.join(', ') : 'None'}\n` +
      `📞 *Emergency Callback:* ${primaryContact.phone}`

    return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(text)}`
  }

  const handleSendWhatsAppSos = async () => {
    try {
      playEmergencyAlertSound()
    } catch (_e) {}

    if (locationSource === 'GPS' && coords) {
      window.open(getWhatsAppUrl(coords), '_blank', 'noopener,noreferrer')
      return
    }

    // Attempt one fresh live GPS/Wi-Fi lock on click (triggers browser prompt on mobile Safari/Chrome)
    const fresh = await refreshGeolocation()
    const targetUrl = getWhatsAppUrl(fresh || coords)
    window.location.href = targetUrl
  }

  const handleCopyHandover = () => {
    const lat = coords?.lat || HYDERABAD_DEFAULT.lat
    const lng = coords?.lng || HYDERABAD_DEFAULT.lng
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
${lat}° N, ${lng}° E (${locationName})
Google Maps Pin: https://maps.google.com/?q=${lat},${lng}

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
    const lat = coords?.lat || HYDERABAD_DEFAULT.lat
    const lng = coords?.lng || HYDERABAD_DEFAULT.lng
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
              <span>Emergency ID Verified</span>
            </span>
            <span className="text-[11px] font-mono px-2 py-1 rounded-lg bg-slate-900 text-slate-400 border border-slate-800">
              DPDP Compliant
            </span>
          </div>
        </div>

        {/* Automated Guardian Dispatch Telemetry Banner */}
        {primaryContact && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-950 border border-emerald-500/40 shadow-2xl space-y-3">
            {/* Top row: Beacon Info & Live Telemetry Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-emerald-900/40">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 flex-shrink-0 animate-pulse">
                  <Send size={15} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide uppercase">
                      Emergency Telemetry Beacon
                    </span>
                    {locationSource === 'GPS' ? (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/60 flex items-center gap-1">
                        <Radio size={11} className="animate-pulse text-emerald-400" /> Live Device GPS {gpsAccuracy ? `(±${gpsAccuracy}m)` : ''}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-600/50 flex items-center gap-1">
                        <Radio size={11} className="animate-pulse text-amber-400" /> Approximate ISP City ({locationName}) — Allow Location
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
                    Target Recipient: <span className="text-white font-bold">{cleanName(primaryContact.name)}</span> ({primaryContact.phone}) • <span className="text-emerald-400 font-mono">{primaryContact.email || 'varunsaini1410@gmail.com'}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom row: Balanced Symmetrical 2-Column Action Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Primary Action: 1-Tap WhatsApp SOS */}
              <button
                type="button"
                onClick={handleSendWhatsAppSos}
                disabled={isRefreshingGeo}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60 border border-emerald-500/80 disabled:opacity-60"
                style={{ backgroundColor: '#059669', color: '#ffffff' }}
                title="Send instant WhatsApp SOS distress dispatch with live GPS pin to guardian"
              >
                <MessageCircle size={16} className="text-white" />
                <span>{isRefreshingGeo ? 'Locking Exact GPS...' : 'WhatsApp SOS'}</span>
              </button>

              {/* Secondary Action: Direct Email GPS Alert */}
              <a
                href={`mailto:${primaryContact.email || 'varunsaini1410@gmail.com'}?subject=${encodeURIComponent(
                  `URGENT: Roadside Emergency Trauma Incident for ${currentPatient.name} (Blood: ${currentPatient.bloodGroup})`
                )}&body=${encodeURIComponent(
                  `RESQVAULT ROADSIDE TRAUMA INCIDENT DISPATCH\n` +
                  `--------------------------------------------------\n` +
                  `PATIENT: ${currentPatient.name} (${currentPatient.age} Yrs, ${currentPatient.gender})\n` +
                  `CASE ID: ${currentPatient.id}\n` +
                  `BLOOD GROUP: ${currentPatient.bloodGroup} (Organ Donor: ${currentPatient.organDonor ? 'Opted In' : 'Standard'})\n\n` +
                  `INCIDENT GPS LOCATION PIN:\n` +
                  `Coordinates: ${coords?.lat || HYDERABAD_DEFAULT.lat}° N, ${coords?.lng || HYDERABAD_DEFAULT.lng}° E (${locationName})\n` +
                  `Google Maps Navigation Pin:\n` +
                  `https://www.google.com/maps?q=${coords?.lat || HYDERABAD_DEFAULT.lat},${coords?.lng || HYDERABAD_DEFAULT.lng}\n\n` +
                  `CRITICAL ALLERGIES:\n` +
                  `${currentPatient.criticalAllergies.length > 0 ? currentPatient.criticalAllergies.map(a => `• ${a}`).join('\n') : '• No Known Drug Allergies (NKDA)'}\n\n` +
                  `LIVE TRAUMA PROFILE & TELEMETRY:\n` +
                  `${window.location.href}\n\n` +
                  `--------------------------------------------------\n` +
                  `Automated Incident Telemetry • India DPDP Act 2023 Aligned`
                )}`}
                onClick={() => {
                  try {
                    playEmergencyAlertSound()
                  } catch (_e) {}
                  setDispatchedNotice(true)
                  setTimeout(() => setDispatchedNotice(false), 5000)
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] border border-slate-700/90 text-white text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 shadow-md"
                style={{ backgroundColor: '#0f172a' }}
              >
                <Mail size={15} className="text-rose-400" />
                <span>{dispatchedNotice ? 'Mail Client Opened' : 'Send Email Alert'}</span>
              </a>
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
                  Zero-Login Emergency ID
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
            <div className="flex items-center gap-3 text-slate-300">
              <div className="w-9 h-9 rounded-xl bg-red-950/70 border border-red-800/80 flex items-center justify-center text-red-400 flex-shrink-0 shadow-sm">
                <MapPin size={17} />
              </div>
              <div>
                <div className="text-white font-bold flex items-center gap-2">
                  <span>Incident Location Telemetry</span>
                  {locationSource === 'GPS' ? (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 flex items-center gap-1 font-semibold">
                      <Radio size={9} className="animate-pulse text-emerald-400" />
                      Hardware GPS Active {gpsAccuracy ? `(±${gpsAccuracy}m)` : ''}
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-600/50 flex items-center gap-1 font-semibold">
                      <Radio size={9} className="animate-pulse text-amber-400" />
                      Approximate ISP Estimate (Allow GPS)
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className="font-mono text-slate-300 text-[11px] font-medium">
                    {locationName ? `${locationName} • ` : ''}{coords ? `${coords.lat}° N, ${coords.lng}° E` : `${HYDERABAD_DEFAULT.lat}° N, ${HYDERABAD_DEFAULT.lng}° E`}
                  </span>
                  <button
                    type="button"
                    onClick={refreshGeolocation}
                    className="text-[10px] text-sky-400 hover:text-sky-300 font-semibold transition flex items-center gap-1 underline"
                    title="Re-query live GPS coordinates from device satellite/Wi-Fi sensor"
                  >
                    <RotateCw size={10} className={isRefreshingGeo ? 'animate-spin' : ''} />
                    <span>{isRefreshingGeo ? 'Querying Device GPS...' : 'Acquire Live Device GPS'}</span>
                  </button>
                </div>
                {geoNotice && (
                  <p className={`text-[11px] font-medium mt-1 ${geoNotice.startsWith('⚠️') ? 'text-amber-300' : 'text-emerald-400 animate-pulse'}`}>
                    {geoNotice}
                  </p>
                )}
              </div>
            </div>

            <a
              href={`https://maps.google.com/?q=${coords?.lat || HYDERABAD_DEFAULT.lat},${coords?.lng || HYDERABAD_DEFAULT.lng}`}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-xl bg-sky-950/40 hover:bg-sky-900/60 border border-sky-500/40 text-sky-300 hover:text-white font-bold flex items-center justify-center gap-1.5 transition text-xs shadow-md"
            >
              <Navigation size={13} />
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
      </div>
    </div>
  )
}

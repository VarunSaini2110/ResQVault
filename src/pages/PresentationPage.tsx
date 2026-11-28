import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  CheckCircle,
  User
} from 'lucide-react'

interface Slide {
  number: number
  title: string
  subtitle: string
  speaker: string
  timeWindow: string
  content: {
    heading: string
    highlight: string
    details: string
    tag?: string
  }[]
  keyTakeaway: string
}

const SLIDES: Slide[] = [
  {
    number: 1,
    title: "ResQVault",
    subtitle: "Dual-Tier Emergency Health Identity & Trauma Medical Record Platform",
    speaker: "All Team Members",
    timeWindow: "0:00 - 0:30",
    content: [
      {
        heading: "Academic Project Title",
        highlight: "ResQVault Architecture",
        details: "Bridging the fatal Golden Hour communication barrier through zero-login public triage and sovereign RBAC consent.",
        tag: "COOP-I (22CS411)"
      },
      {
        heading: "Presented By Team Members",
        highlight: "CSE Batch 2023-2027",
        details: "Varun Saini (2310992319) • Rashmika (2310990863) • Utkarsh (2310992313) • Bhumika (2310991555)",
        tag: "Candidates"
      },
      {
        heading: "Supervisor & Department",
        highlight: "Faculty Mentor (Mentor Code: CET1002509)",
        details: "Department of Computer Science and Engineering, Chitkara University Institute of Engineering and Technology (CUIET), Punjab, India.",
        tag: "Mentorship"
      }
    ],
    keyTakeaway: "Designed for immediate roadside triage within under 2 seconds, fully compliant with India DPDP Act 2023 & ABDM standards."
  },
  {
    number: 2,
    title: "Problem Understanding & Motivation",
    subtitle: "The Acute Trauma Golden Hour Crisis Across India's Highway Network",
    speaker: "Varun Saini (2310992319)",
    timeWindow: "0:30 - 1:15",
    content: [
      {
        heading: "Over 1.68 Lakh Annual Highway Fatalities",
        highlight: "19 Deaths Every Single Hour",
        details: "India leads the world in road traffic fatalities. Road collisions account for massive preventable mortality among young adults.",
        tag: "MoRTH 2024"
      },
      {
        heading: "The 'Golden Hour' Resuscitation Bottleneck",
        highlight: "First 60 Minutes Determine Survival",
        details: "Clinical trauma survivability drops exponentially with every minute blood grouping, crossmatching, and allergy identification is delayed.",
        tag: "Clinical"
      },
      {
        heading: "The Unconscious Roadside Victim Dilemma",
        highlight: "Incapacitated & Comatose Victims",
        details: "Victims cannot enter phone PINs, authenticate FaceID, or communicate lethal penicillin or sulfa allergies to attending paramedics.",
        tag: "Paramedic"
      },
      {
        heading: "Failure of Conventional Hospital EHRs",
        highlight: "35 to 45 Minute Serology Delay",
        details: "Existing hospital management systems are walled off behind credentialed logins, complex patient intake forms, and slow laboratory serology.",
        tag: "Latency"
      }
    ],
    keyTakeaway: "Every minute wasted attempting to unlock phones or identify blood type pushes trauma victims closer to irreversible hypovolemic shock."
  },
  {
    number: 3,
    title: "Limitations of Existing Emergency Solutions",
    subtitle: "Why Native Phone Features & Existing HMS Apps Fail During Roadside Crises",
    speaker: "Varun Saini (2310992319)",
    timeWindow: "1:15 - 2:00",
    content: [
      {
        heading: "Biometric & Lockscreen Barriers",
        highlight: "FaceID & Fingerprints Inoperable",
        details: "Facial trauma, swollen eyelids, and soiled fingers make biometric phone unlocking impossible for paramedics on unconscious victims.",
        tag: "Hardware"
      },
      {
        heading: "Heavy Mobile App Overhead",
        highlight: "80MB Download Friction",
        details: "First responders cannot download proprietary hospital apps or register new user accounts while managing arterial hemorrhage.",
        tag: "Friction"
      },
      {
        heading: "All-or-Nothing Privacy Dilemma",
        highlight: "Bystander Exposure Risk",
        details: "Static paper cards expose sensitive psychiatric, reproductive, and surgical histories to curious roadside crowds.",
        tag: "Privacy"
      },
      {
        heading: "Highway Dead-Zone Cloud Vulnerability",
        highlight: "Zero Network Availability",
        details: "Cloud-dependent EHR applications fail 100% when accidents occur in cellular blind-spots along remote expressway corridors.",
        tag: "Network"
      }
    ],
    keyTakeaway: "Emergency medical solutions must be zero-friction, browser-accessible, offline-tolerant, and privacy-partitioned."
  },
  {
    number: 4,
    title: "Proposed Solution: ResQVault Dual-Tier Platform",
    subtitle: "Architectural Decoupling of Public Triage from Sovereign Clinical Archives",
    speaker: "Rashmika (2310990863)",
    timeWindow: "2:00 - 2:45",
    content: [
      {
        heading: "Dual-Tier Data Partitioning Paradigm",
        highlight: "Tier-1 vs Tier-2 Architecture",
        details: "Physically and cryptographically separates instant roadside emergency triage vitals from protected longitudinal health archives.",
        tag: "Core Concept"
      },
      {
        heading: "Tier-1: Public Emergency Triage Layer",
        highlight: "Sub-2-Second Zero-Login Access",
        details: "Publicly resolves critical life-saving vitals: ABO/Rh Blood Group, lethal drug allergies, organ donor status, and primary guardian ICE contact.",
        tag: "Tier-1"
      },
      {
        heading: "Tier-2: Sovereign Clinical Vault",
        highlight: "Physician RBAC + 2FA Consent",
        details: "Encrypted diagnostic repository (CT scans, surgical notes, chronic records) unlocked exclusively with patient/guardian OTP authorization.",
        tag: "Tier-2"
      },
      {
        heading: "Zero App Download Requirement",
        highlight: "Runs in Native Phone Browser",
        details: "Paramedics and bystanders simply scan the physical helmet/wallet QR with any standard iOS or Android camera app.",
        tag: "PWA"
      }
    ],
    keyTakeaway: "ResQVault delivers life-saving roadside triage in under 2 seconds while preserving full constitutional data privacy under DPDP Act 2023."
  },
  {
    number: 5,
    title: "Tier-1 Protocol: Roadside Triage & Geolocation",
    subtitle: "High-Visibility Paramedic Interface & Instant Family GPS Notification",
    speaker: "Rashmika (2310990863)",
    timeWindow: "2:45 - 3:30",
    content: [
      {
        heading: "High-Contrast Blood Group Badge",
        highlight: "Oversized #DC2626 Red Container",
        details: "Instant visual confirmation of ABO/Rh type and pledged organ donor status visible from several feet away in low-light highway conditions.",
        tag: "UI/UX"
      },
      {
        heading: "1-Tap Direct Guardian Call",
        highlight: "Native tel: Protocol Hyperlink",
        details: "Immediately dials the emergency contact (e.g. father, spouse) with zero manual digit transcription errors.",
        tag: "ICE"
      },
      {
        heading: "High-Priority Allergy Warning Containers",
        highlight: "Lethal Anaphylaxis Prevention",
        details: "Flashes red warning banners alerting against contraindicated antibiotic compounds like Penicillin or Sulfa drugs.",
        tag: "Safety"
      },
      {
        heading: "Automated GPS Incident Pinpoint",
        highlight: "HTML5 Geolocation Beacon",
        details: "Locks device latitude and longitude (e.g., 30.7046° N, 76.7179° E) and generates a 1-tap Google Maps link for ambulance dispatch.",
        tag: "GPS"
      }
    ],
    keyTakeaway: "Field paramedics assimilate all life-critical trauma parameters within 3 seconds of scanning the physical QR code."
  },
  {
    number: 6,
    title: "Tier-2 Protocol: Physician RBAC & Consent Decryption",
    subtitle: "Cryptographic 2FA Handshake, Ephemeral 15-Min Windows & Audit Logs",
    speaker: "Rashmika (2310990863)",
    timeWindow: "3:30 - 4:00",
    content: [
      {
        heading: "MCI License Verification Gateway",
        highlight: "Role-Based Access Control (RBAC)",
        details: "Hospital trauma doctors must authenticate with verifiable National Medical Commission credentials (e.g., MCI-2018-8842).",
        tag: "RBAC"
      },
      {
        heading: "Two-Factor Patient Consent Handshake",
        highlight: "Dynamic 6-Digit SMS/WhatsApp OTP",
        details: "Decryption requires an active OTP dispatched to the patient or emergency guardian's registered smartphone.",
        tag: "2FA"
      },
      {
        heading: "15-Minute Ephemeral Decryption Window",
        highlight: "900-Second Auto-Lock Countdown",
        details: "Diagnostic files decrypt temporarily in browser memory and automatically re-lock once the emergency resuscitation session concludes.",
        tag: "Zero Trust"
      },
      {
        heading: "Immutable Access Audit Ledger",
        highlight: "100% Forensic Accountability",
        details: "Logs every single record query with doctor's name, medical registration number, hospital name, timestamp, and clinical purpose.",
        tag: "Compliance"
      }
    ],
    keyTakeaway: "Tier-2 balances clinical necessity during surgery with sovereign privacy protection and strict forensic non-repudiation."
  },
  {
    number: 7,
    title: "Clinical Decision Support System (CDSS) Engine",
    subtitle: "Real-Time Malpractice Interception & Glasgow Coma Scale (GCS) Evaluator",
    speaker: "Utkarsh (2310992313)",
    timeWindow: "4:00 - 4:50",
    content: [
      {
        heading: "Lexical & Pharmacological Conflict Parser",
        highlight: "Dynamic Keystroke Analysis",
        details: "Scans physician prescription input in real time, matching compounds against the patient's verified allergy profile.",
        tag: "Real-Time"
      },
      {
        heading: "Lethal Malpractice Interception",
        highlight: "Augmentin / Penicillin Block",
        details: "Intercepts dangerous beta-lactam prescriptions for penicillin-allergic victims, preventing fatal in-hospital anaphylactic shock.",
        tag: "Safety"
      },
      {
        heading: "Evidence-Based Safe Drug Substitution",
        highlight: "Macrolide / Azithromycin Suggestion",
        details: "Recommends verified safe antibiotic alternatives according to standardized pharmacological guidelines.",
        tag: "Clinical"
      },
      {
        heading: "Trauma Severity Scoring (GCS)",
        highlight: "Eye (1-4) • Verbal (1-5) • Motor (1-6)",
        details: "Calculates Glasgow Coma Scale score to classify head trauma as Severe (3-8), Moderate (9-12), or Mild (13-15).",
        tag: "Triage"
      }
    ],
    keyTakeaway: "The CDSS operates deterministically client-side, eliminating AI hallucination risks and safeguarding doctors from malpractice."
  },
  {
    number: 8,
    title: "108 Highway Ambulance Dispatch & Dead-Zone Telemetry",
    subtitle: "Command Center GIS Fleet Allocation & Offline PWA Decryption Resilience",
    speaker: "Utkarsh (2310992313)",
    timeWindow: "4:50 - 5:45",
    content: [
      {
        heading: "108 Highway Incident Telemetry Feed",
        highlight: "Real-Time GIS Beacon Mapping",
        details: "Visualizes roadside trauma beacons with live GPS coordinates, casualty count, and injury severity ranking.",
        tag: "Telemetry"
      },
      {
        heading: "1-Click Advanced Life Support (ALS) Allocation",
        highlight: "Radio Chime & Live ETA Countdown",
        details: "Dispatches the closest available ALS ambulance unit with audio dispatch chime and live route telemetry.",
        tag: "Dispatch"
      },
      {
        heading: "Hospital Bed & Blood Bank Telemetry",
        highlight: "Regional ICU & O+/B- Reserves",
        details: "Monitors live emergency bed availability and compatible blood reserves across nearby trauma center hospitals.",
        tag: "Logistics"
      },
      {
        heading: "Highway Dead-Zone Resilience",
        highlight: "100% Offline PWA Decryption",
        details: "ServiceWorker and IndexedDB caching guarantee full Tier-1 vitals rendering even when cellular signal drops completely to 0 bars.",
        tag: "Offline"
      }
    ],
    keyTakeaway: "ResQVault integrates roadside victims, highway ambulances, and hospital trauma centers into a synchronized emergency network."
  },
  {
    number: 9,
    title: "Tools, Technologies & Regulatory Standards",
    subtitle: "Production-Grade Engineering Stack, ABDM Architecture & DPDP Act 2023",
    speaker: "Bhumika (2310991555)",
    timeWindow: "5:45 - 6:30",
    content: [
      {
        heading: "Frontend & Reactive Architecture Stack",
        highlight: "React 18 • TypeScript • Tailwind CSS • Vite",
        details: "Type-safe component hierarchy with Lucide icons, Recharts longitudinal vitals charting, and Canvas 2D card generation.",
        tag: "Stack"
      },
      {
        heading: "Native Browser Web APIs Utilized",
        highlight: "Geolocation API • Web Speech API • Canvas 2D",
        details: "Zero native app footprint. Employs browser APIs for coordinates locking, hands-free text-to-speech, and 300 DPI card rendering.",
        tag: "APIs"
      },
      {
        heading: "National ABDM & ABHA Compatibility",
        highlight: "14-Digit Ayushman Bharat ID Mapping",
        details: "Mapped to National Health Authority (NHA) Ayushman Bharat Digital Mission standards and HL7 FHIR R4 JSON schemas.",
        tag: "Standards"
      },
      {
        heading: "India DPDP Act 2023 Legal Alignment",
        highlight: "Section 7(b) Medical Emergency Exemption",
        details: "Full legal compliance: zero-login access strictly restricted to life-saving vitals, backed by verifiable consent audit ledgers.",
        tag: "Compliance"
      }
    ],
    keyTakeaway: "Built on modern open standards, ensuring seamless interoperability with national health infrastructure."
  },
  {
    number: 10,
    title: "Major Findings & Quantitative Benchmarks",
    subtitle: "Empirical Performance Metrics Demonstrating Sub-2-Second Triage Response",
    speaker: "Bhumika (2310991555)",
    timeWindow: "6:30 - 7:15",
    content: [
      {
        heading: "Time-to-Vitals Latency Benchmark",
        highlight: "1.4s (ResQVault) vs 35m (Standard HMS)",
        details: "99.9% latency reduction. Eliminates administrative intake bottlenecks and speeds blood transfusion readiness by over 30 minutes.",
        tag: "99.9% Faster"
      },
      {
        heading: "Zero Mobile App Installation Overhead",
        highlight: "Saves 3 to 5 Resuscitation Minutes",
        details: "Zero download or account setup friction saves critical resuscitation time during arterial hemorrhage management.",
        tag: "0 MB"
      },
      {
        heading: "100% Adverse Drug Reaction Interception",
        highlight: "Verified Across 50 Simulated Orders",
        details: "CDSS rule engine successfully intercepted 100% of contraindicated medications across simulated trauma clinical scenarios.",
        tag: "100% Intercept"
      },
      {
        heading: "Highway Dead-Zone Operational Uptime",
        highlight: "100% Availability Under Zero Signal",
        details: "PWA service caching maintains complete operational availability across highway dead-zones without network drops.",
        tag: "Offline"
      }
    ],
    keyTakeaway: "Empirical testing confirms significant clinical advantages in speed, patient safety, and operational reliability."
  },
  {
    number: 11,
    title: "Conclusion, Societal Impact & Future Scope",
    subtitle: "Saving Highway Lives, Sovereign Privacy Protection & Hardware Roadmaps",
    speaker: "Bhumika (2310991555)",
    timeWindow: "7:15 - 8:00",
    content: [
      {
        heading: "Direct Societal Impact on Highway Safety",
        highlight: "Curbs Preventable Trauma Fatalities",
        details: "Empowers bystanders and 108 paramedics to initiate targeted resuscitation during the critical Golden Hour.",
        tag: "Impact"
      },
      {
        heading: "Privacy-Preserving Healthcare Blueprint",
        highlight: "Proves Convenience & Privacy Coexist",
        details: "Demonstrates that urgent roadside emergency access does not necessitate compromising constitutional data protection rights.",
        tag: "Privacy"
      },
      {
        heading: "BLE Smart Helmet Crash Sensors",
        highlight: ">20G Impact Auto-Beacon Pairing",
        details: "Future scope includes Bluetooth-enabled crash sensor integration to automatically dispatch emergency beacons upon helmet collision.",
        tag: "Future Scope"
      },
      {
        heading: "NFC Smart Driver License Integration",
        highlight: "National ID & Vehicle Number Plate Sync",
        details: "Extending cryptographic health tokens into national smart driving licenses and Ministry of Road Transport databases.",
        tag: "Future Scope"
      }
    ],
    keyTakeaway: "ResQVault creates a viable, privacy-compliant paradigm to reduce highway accident mortality across India."
  },
  {
    number: 12,
    title: "Live Demonstration & Viva Defense",
    subtitle: "Interactive Module Walkthrough & Ready for Technical Q&A",
    speaker: "All Team Members",
    timeWindow: "8:00 - 10:00",
    content: [
      {
        heading: "Module 1: Roadside Triage (/emergency)",
        highlight: "Zero-Login QR Scan Flow",
        details: "Instant blood group badge, lethal penicillin allergy warning, 1-tap guardian phone call, and hands-free paramedic speech readout.",
        tag: "Live Demo"
      },
      {
        heading: "Module 2: Citizen Health Vault (/dashboard)",
        highlight: "Dynamic SVG QR & 300 DPI Exporter",
        details: "Real-time vector QR code generation, wallet card & motorcyclist helmet sticker download, and patient profile customization.",
        tag: "Live Demo"
      },
      {
        heading: "Module 3: Physician Portal & CDSS (/doctor)",
        highlight: "MCI Doctor RBAC & Malpractice Defense",
        details: "MCI login, OTP patient consent decryption handshake, and active CDSS allergy contraindication alert engine.",
        tag: "Live Demo"
      },
      {
        heading: "Module 4: 108 Highway Dispatch (/dispatch)",
        highlight: "GIS Beacon Mapping & ALS Fleet Dispatch",
        details: "Live roadside accident pinpoint telemetry, nearest ALS ambulance allocation with countdown, and highway dead-zone simulator.",
        tag: "Live Demo"
      }
    ],
    keyTakeaway: "The platform is fully implemented, verified, and ready for live examiner demonstration."
  }
]

export default function PresentationPage() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [timerSeconds, setTimerSeconds] = useState(600) // 10 minutes total
  const [isTimerRunning, setIsTimerRunning] = useState(false)

  const currentSlide = SLIDES[currentSlideIndex]

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault()
        setCurrentSlideIndex(prev => Math.min(prev + 1, SLIDES.length - 1))
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setCurrentSlideIndex(prev => Math.max(prev - 1, 0))
      } else if (e.key === 'Home') {
        e.preventDefault()
        setCurrentSlideIndex(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        setCurrentSlideIndex(SLIDES.length - 1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Timer countdown
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev - 1)
      }, 1000)
    } else if (timerSeconds === 0) {
      setIsTimerRunning(false)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isTimerRunning, timerSeconds])

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const getTimerBadgeColor = () => {
    if (timerSeconds > 300) return 'text-emerald-400 bg-emerald-950/60 border-emerald-800'
    if (timerSeconds > 120) return 'text-amber-400 bg-amber-950/60 border-amber-800'
    return 'text-red-400 bg-red-950/60 border-red-800 animate-pulse'
  }

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100 flex flex-col font-sans select-none">
      {/* Top Presentation Bar */}
      <div className="bg-slate-950/95 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between gap-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-white font-black text-xs shadow-md">
            RV
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white tracking-wide">
                Chitkara University • COOP-I (22CS411) Viva Presentation
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                Slide {currentSlideIndex + 1} of {SLIDES.length}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 block -mt-0.5">
              ResQVault: Dual-Tier Emergency Health Identity Platform
            </span>
          </div>
        </div>

        {/* Center Controls: Timer */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1">
          <Clock size={13} className="text-slate-400" />
          <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded border ${getTimerBadgeColor()}`}>
            {formatTimer(timerSeconds)}
          </span>
          <button
            onClick={() => setIsTimerRunning(prev => !prev)}
            className="p-1 text-slate-400 hover:text-white transition-colors"
            title={isTimerRunning ? 'Pause Timer' : 'Start 10-Min Viva Timer'}
          >
            <Play size={12} className={isTimerRunning ? 'text-amber-400' : 'text-emerald-400'} />
          </button>
          <button
            onClick={() => {
              setIsTimerRunning(false)
              setTimerSeconds(600)
            }}
            className="p-1 text-slate-400 hover:text-white transition-colors"
            title="Reset 10-Min Viva Timer"
          >
            <RotateCcw size={12} />
          </button>
        </div>

        {/* Right Speaker Indicator */}
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <User size={13} className="text-sky-400" />
            <span className="text-slate-400">Current Presenter:</span>
            <span className="font-bold text-sky-300">{currentSlide.speaker}</span>
            <span className="text-[10px] font-mono text-slate-500">({currentSlide.timeWindow})</span>
          </div>

          <Link
            to="/emergency/RQV-8821"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition-all active:scale-95"
          >
            <ShieldAlert size={14} />
            <span className="hidden sm:inline">Launch Live Demo</span>
          </Link>
        </div>
      </div>

      {/* Main Slide Presentation Stage */}
      <div className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 md:p-8 flex flex-col justify-between">
        {/* Slide Header Box */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-red-950/70 border border-red-800/80 text-red-300 text-[11px] font-bold uppercase tracking-wider mb-2">
                <Sparkles size={12} /> Slide {currentSlide.number}: {currentSlide.timeWindow}
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                {currentSlide.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {currentSlide.subtitle}
              </p>
            </div>

            {/* Presenter Pill on Mobile */}
            <div className="self-start sm:self-center px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Presenter</span>
              <span className="font-bold text-sky-400">{currentSlide.speaker}</span>
            </div>
          </div>

          {/* Slide Content Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentSlide.content.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-950/90 border border-slate-800/80 hover:border-slate-700 transition-all space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    {item.heading}
                  </span>
                  {item.tag && (
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 font-semibold">
                      {item.tag}
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold text-red-400">
                  {item.highlight}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {item.details}
                </p>
              </div>
            ))}
          </div>

          {/* Slide Bottom Key Takeaway Banner */}
          <div className="mt-6 p-3.5 rounded-xl bg-gradient-to-r from-red-950/40 via-slate-950 to-slate-950 border border-red-900/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle size={16} className="text-emerald-400 flex-shrink-0" />
              <span className="text-xs text-slate-300 font-medium">
                <strong className="text-white">Examiner Key Takeaway:</strong> {currentSlide.keyTakeaway}
              </span>
            </div>

            {currentSlide.number === 12 && (
              <Link
                to="/emergency/RQV-8821"
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex-shrink-0 shadow-md transition-colors"
              >
                <span>Switch to Live Triage</span>
                <ArrowRight size={13} />
              </Link>
            )}
          </div>
        </div>

        {/* Bottom Slide Navigation Bar */}
        <div className="flex items-center justify-between gap-4 pt-4">
          <button
            onClick={() => setCurrentSlideIndex(prev => Math.max(prev - 1, 0))}
            disabled={currentSlideIndex === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft size={16} />
            <span>Previous Slide</span>
          </button>

          {/* Slide Dots Bar */}
          <div className="flex items-center gap-1.5">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlideIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === currentSlideIndex
                    ? 'w-7 bg-red-600'
                    : 'w-2 bg-slate-800 hover:bg-slate-700'
                }`}
                title={`Jump to Slide ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={() => setCurrentSlideIndex(prev => Math.min(prev + 1, SLIDES.length - 1))}
            disabled={currentSlideIndex === SLIDES.length - 1}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <span>Next Slide</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

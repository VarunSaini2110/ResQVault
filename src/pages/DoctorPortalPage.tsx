import React, { useState, useEffect } from 'react'
import {
  Stethoscope,
  ShieldCheck,
  Search,
  Lock,
  Unlock,
  KeyRound,
  FileText,
  AlertTriangle,
  PlusCircle,
  Eye,
  X,
  Image as ImageIcon,
  ZoomIn,
  Pill,
  Calculator,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Building2,
  LogOut,
  Smartphone,
  RotateCw,
  Upload,
  Paperclip,
  CheckCircle2
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { MedicalRecord } from '../types'
import { playAuthSuccessSound } from '../utils/soundEffects'
import { requestOtpFromBackend, verifyOtpWithBackend } from '../lib/api'
import { SAMPLE_CT_SCAN_SVG, SAMPLE_SURGERY_LAPAROSCOPY_SVG } from '../utils/medicalScans'
import { readMedicalScanFile } from '../utils/fileUpload'

interface DrugConflict {
  drug: string
  severity: 'LETHAL' | 'MODERATE' | 'SAFE'
  matchedReason: string
  safeAlternative: string
}

export default function DoctorPortalPage() {
  const {
    allPatients,
    getPatientById,
    doctor,
    addMedicalRecord,
    addAccessLog,
    isDoctorAuthenticated,
    loginDoctor,
    logoutDoctor,
    createNewPatient
  } = useApp()

  // In-page Doctor Login form state (Empty by default for realistic production entry)
  const [inputDoctorName, setInputDoctorName] = useState('')
  const [inputLicense, setInputLicense] = useState('')
  const [inputHospital, setInputHospital] = useState('')
  const [inputSpecialization, setInputSpecialization] = useState('')

  const [searchQuery, setSearchQuery] = useState('RQV-8821')
  const [activeCaseId, setActiveCaseId] = useState('RQV-8821')
  const currentPatient = getPatientById(activeCaseId)

  // ER New Patient Intake modal state (Doctor registers arriving patient)
  const [showRegisterPatientModal, setShowRegisterPatientModal] = useState(false)
  const [erName, setErName] = useState('')
  const [erAge, setErAge] = useState(28)
  const [erGender, setErGender] = useState<'Male' | 'Female' | 'Other'>('Male')
  const [erBlood, setErBlood] = useState<'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'>('O+')
  const [erEmail, setErEmail] = useState('')
  const [erPhone, setErPhone] = useState('')
  const [erAllergies, setErAllergies] = useState('')
  const [erConditions, setErConditions] = useState('')
  const [erGuardianName, setErGuardianName] = useState('')
  const [erGuardianPhone, setErGuardianPhone] = useState('')
  const [erGuardianEmail, setErGuardianEmail] = useState('')
  const [showMoreErFields, setShowMoreErFields] = useState(false)

  const [isOtpRequested, setIsOtpRequested] = useState(false)
  const [enteredOtp, setEnteredOtp] = useState('')
  const [isConsentVerified, setIsConsentVerified] = useState(false)
  const [otpError, setOtpError] = useState('')
  const [sessionSeconds, setSessionSeconds] = useState(900) // 15-minute countdown
  const [isResending, setIsResending] = useState(false)
  const [resendNotice, setResendNotice] = useState(false)

  // Add new consultation record form state
  const [showAddModal, setShowAddModal] = useState(false)
  const [recordTitle, setRecordTitle] = useState('')
  const [recordCategory, setRecordCategory] = useState<MedicalRecord['category']>('PRESCRIPTION')
  const [recordNotes, setRecordNotes] = useState('')
  const [prescribedDrugInput, setPrescribedDrugInput] = useState('')
  const [scanFileUrl, setScanFileUrl] = useState<string>('')
  const [scanFileName, setScanFileName] = useState<string>('')
  const [uploadError, setUploadError] = useState<string>('')
  const [detectedConflict, setDetectedConflict] = useState<DrugConflict | null>(null)

  // Clinical Calculator Tool Tab
  const [showGcsModal, setShowGcsModal] = useState(false)
  const [gcsEye, setGcsEye] = useState(4)
  const [gcsVerbal, setGcsVerbal] = useState(5)
  const [gcsMotor, setGcsMotor] = useState(6)

  // Preview record modal with simulated radiography viewer
  const [previewRecord, setPreviewRecord] = useState<MedicalRecord | null>(null)
  const [invertContrast, setInvertContrast] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)

  // Countdown timer for active decrypted session
  useEffect(() => {
    let timer: any
    if (isConsentVerified && sessionSeconds > 0) {
      timer = setInterval(() => {
        setSessionSeconds(prev => (prev > 0 ? prev - 1 : 0))
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [isConsentVerified, sessionSeconds])

  // Real-time Drug Allergy & Contraindication Check
  useEffect(() => {
    const text = (prescribedDrugInput + ' ' + recordNotes + ' ' + recordTitle).toLowerCase()

    if (text.includes('penicillin') || text.includes('amoxicillin') || text.includes('augmentin') || text.includes('ampicillin')) {
      const hasPenicillinAllergy = currentPatient.criticalAllergies.some(a => a.toLowerCase().includes('penicillin'))
      if (hasPenicillinAllergy) {
        setDetectedConflict({
          drug: 'Amoxicillin / Beta-Lactam Antibiotic',
          severity: 'LETHAL',
          matchedReason: 'Patient has documented severe Penicillin Anaphylaxis risk.',
          safeAlternative: 'IV Ciprofloxacin (400mg) or Azithromycin (500mg)'
        })
        return
      }
    }

    if (text.includes('ibuprofen') || text.includes('brufen') || text.includes('nsaid') || text.includes('diclofenac') || text.includes('aspirin')) {
      const hasNsaidAllergy = currentPatient.criticalAllergies.some(a => a.toLowerCase().includes('nsaid') || a.toLowerCase().includes('ibuprofen'))
      const isAnticoagulated = currentPatient.chronicConditions.some(c => c.toLowerCase().includes('anticoagulation') || c.toLowerCase().includes('warfarin'))
      const isPregnant = currentPatient.chronicConditions.some(c => c.toLowerCase().includes('pregnancy'))

      if (hasNsaidAllergy || isAnticoagulated || isPregnant) {
        setDetectedConflict({
          drug: 'NSAID / Anti-Inflammatory Agent',
          severity: 'LETHAL',
          matchedReason: hasNsaidAllergy
            ? 'Patient has documented severe NSAID-induced bronchospasm risk.'
            : isAnticoagulated
            ? 'Active Warfarin therapy: Co-administration causes acute gastrointestinal hemorrhage.'
            : 'Pregnancy precaution: NSAIDs strictly contraindicated in 2nd/3rd trimester (ductus arteriosus risk).',
          safeAlternative: 'Oral / IV Paracetamol (Acetaminophen 1g Q8H)'
        })
        return
      }
    }

    if (text.includes('morphine') || text.includes('tramadol') || text.includes('fentanyl')) {
      const hasOpiateAllergy = currentPatient.criticalAllergies.some(a => a.toLowerCase().includes('morphine') || a.toLowerCase().includes('opiate'))
      if (hasOpiateAllergy) {
        setDetectedConflict({
          drug: 'Opiate Analgesic',
          severity: 'LETHAL',
          matchedReason: 'Documented severe respiratory arrest / hypersensitivity with Morphine compounds.',
          safeAlternative: 'Ketorolac (if renal function normal) or localized regional nerve block'
        })
        return
      }
    }

    if (text.includes('sulfa') || text.includes('bactrim') || text.includes('septran')) {
      const hasSulfaAllergy = currentPatient.criticalAllergies.some(a => a.toLowerCase().includes('sulfa'))
      if (hasSulfaAllergy) {
        setDetectedConflict({
          drug: 'Sulfonamide Compound',
          severity: 'LETHAL',
          matchedReason: 'Severe cutaneous Stevens-Johnson Syndrome risk.',
          safeAlternative: 'Nitrofurantoin or Ceftriaxone'
        })
        return
      }
    }

    if (text.includes('mri') || text.includes('magnetic resonance')) {
      const hasPacemaker = (currentPatient.chronicConditions || []).some(c =>
        c.toLowerCase().includes('pacemaker')
      )
      if (hasPacemaker) {
        setDetectedConflict({
          drug: 'MRI Diagnostic Imaging',
          severity: 'LETHAL',
          matchedReason: 'Patient has an implanted Cardiac Pacemaker — MRI magnetic field risks fatal heating & pacing failure.',
          safeAlternative: 'Non-Contrast CT Scan or Bedside Ultrasound (USG)'
        })
        return
      }
    }

    setDetectedConflict(null)
  }, [prescribedDrugInput, recordNotes, recordTitle, currentPatient])

  const handleLookup = (query: string) => {
    const clean = query.trim().toLowerCase()
    if (!clean) return
    const matched = allPatients.find(
      p =>
        p.id.toLowerCase() === clean ||
        p.name.toLowerCase().includes(clean) ||
        (p.email && p.email.toLowerCase() === clean)
    )
    const targetId = matched ? matched.id : query.trim().toUpperCase()
    setActiveCaseId(targetId)
    setSearchQuery(targetId)
    setIsConsentVerified(false)
    setIsOtpRequested(false)
    setEnteredOtp('')
    setSessionSeconds(900)
    setPrescribedDrugInput('')
    setDetectedConflict(null)
  }

  const handleRequestOtp = async () => {
    setIsOtpRequested(true)
    setOtpError('')
    const targetEmail =
      currentPatient.emergencyContacts?.[0]?.email ||
      currentPatient.email ||
      'varunsaini1410@gmail.com'
    await requestOtpFromBackend(currentPatient.id, targetEmail)
  }

  const admitErPatient = (customName?: string) => {
    const resolvedName = (customName ?? erName).trim()
    if (!resolvedName) return
    const fallbackEmail = `er-${Date.now().toString().slice(-6)}@hospital-intake.local`
    const finalEmail = erEmail.trim() || fallbackEmail
    const finalPhone = erGuardianPhone.trim() || erPhone.trim() || 'Pending Reception Update'
    const created = createNewPatient(
      {
        name: resolvedName,
        age: Number(erAge) || 28,
        gender: erGender,
        bloodGroup: erBlood,
        organDonor: false,
        criticalAllergies: erAllergies ? erAllergies.split(',').map(s => s.trim()).filter(Boolean) : [],
        chronicConditions: erConditions ? erConditions.split(',').map(s => s.trim()).filter(Boolean) : [],
        currentMedications: [],
        emergencyContacts: [
          {
            id: `c-${Date.now()}`,
            name: erGuardianName.trim() || 'Family Contact (Pending)',
            relationship: 'Guardian',
            phone: finalPhone,
            email: erGuardianEmail.trim() || finalEmail,
            isPrimary: true
          }
        ],
        email: finalEmail,
        phone: finalPhone
      },
      { preserveSession: true }
    )
    setActiveCaseId(created.id)
    setSearchQuery(created.id)
    setIsConsentVerified(true)
    setSessionSeconds(900)
    setShowRegisterPatientModal(false)
    setShowMoreErFields(false)
    setErName('')
    setErEmail('')
    setErPhone('')
    setErAllergies('')
    setErConditions('')
    setErGuardianName('')
    setErGuardianPhone('')
    setErGuardianEmail('')
    playAuthSuccessSound()
  }

  const handleCreateErPatient = (e: React.FormEvent) => {
    e.preventDefault()
    admitErPatient()
  }

  const handleResendOtp = async () => {
    setIsResending(true)
    await handleRequestOtp()
    setIsResending(false)
    setResendNotice(true)
    setTimeout(() => setResendNotice(false), 4000)
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    const targetEmail =
      currentPatient.emergencyContacts?.[0]?.email ||
      currentPatient.email ||
      'varunsaini1410@gmail.com'
    const verifyResp = await verifyOtpWithBackend({
      patientId: currentPatient.id,
      otpCode: enteredOtp.trim(),
      email: targetEmail,
      doctorName: doctor.name,
      doctorLicense: doctor.medicalRegId,
      hospitalName: doctor.hospital
    })

    if (verifyResp && verifyResp.verified) {
      try {
        playAuthSuccessSound()
      } catch (_e) {}
      setIsConsentVerified(true)
      setOtpError('')
      if (verifyResp.windowSecondsRemaining) {
        setSessionSeconds(verifyResp.windowSecondsRemaining)
      }

      // Log successful patient consent access
      addAccessLog(
        {
          doctorName: doctor.name,
          doctorLicense: doctor.medicalRegId,
          hospitalName: doctor.hospital,
          timestamp: new Date().toLocaleString(),
          purpose: 'Clinical Assessment & Diagnostic History Review',
          verificationMethod: 'PATIENT_OTP',
          status: 'GRANTED'
        },
        currentPatient.id
      )
    } else {
      setOtpError('Invalid OTP code. Please re-enter the code dispatched to patient smartphone or email.')
    }
  }

  const handleSaveConsultation = (e: React.FormEvent) => {
    e.preventDefault()
    if (!recordTitle.trim()) return

    if (detectedConflict && detectedConflict.severity === 'LETHAL') {
      const confirmOverride = confirm(
        `🚨 WARNING: You are attempting to prescribe a drug with a LETHAL CONTRAINDICATION: ${detectedConflict.matchedReason}\n\nDo you take full legal and medical responsibility to override?`
      )
      if (!confirmOverride) return
    }

    const safeNotes = recordNotes.trim() || 'Clinical evaluation & diagnostic scan recorded in emergency ward.'
    const fullNotes = prescribedDrugInput.trim()
      ? `Rx Prescribed: ${prescribedDrugInput.trim()}\nClinical Notes: ${safeNotes}`
      : safeNotes

    const finalScanUrl = scanFileUrl || (recordCategory === 'LAB_REPORT' ? SAMPLE_CT_SCAN_SVG : recordCategory === 'SURGERY' ? SAMPLE_SURGERY_LAPAROSCOPY_SVG : undefined)

    addMedicalRecord(
      {
        title: recordTitle.trim(),
        category: recordCategory,
        date: new Date().toISOString().split('T')[0],
        doctorName: doctor.name,
        hospitalName: doctor.hospital,
        notes: fullNotes,
        fileUrl: finalScanUrl,
        isEncrypted: true
      },
      currentPatient.id
    )

    setShowAddModal(false)
    setRecordTitle('')
    setRecordNotes('')
    setPrescribedDrugInput('')
    setScanFileUrl('')
    setScanFileName('')
    setUploadError('')
    setDetectedConflict(null)
  }

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const totalGcs = gcsEye + gcsVerbal + gcsMotor

  // If Doctor is not verified, show in-page Physician MCI Gateway
  if (!isDoctorAuthenticated) {
    const handleDoctorLoginSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      if (!inputLicense.trim() || !inputHospital.trim()) return
      playAuthSuccessSound()
      loginDoctor(
        inputLicense.trim(),
        inputHospital.trim(),
        inputDoctorName.trim() || undefined,
        inputSpecialization.trim() || undefined
      )
    }

    return (
      <div className="min-h-screen bg-[#090d16] text-slate-100 flex items-center justify-center p-3 sm:p-6 pb-28 md:pb-6">
        <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-2xl space-y-5 sm:space-y-6">

          {/* Gateway Header */}
          <div className="text-center space-y-2.5 sm:space-y-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 mx-auto shadow-lg shadow-indigo-600/20">
              <Stethoscope size={26} />
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-[11px] sm:text-xs font-bold">
              <ShieldCheck size={13} /> National Medical Commission (NMC) • Level 2 Clinical Gateway
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-white">
              Doctor & Surgeon Sign-In / Register
            </h1>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Access to confidential clinical records, surgical archives, and CDSS drug interaction engines is restricted to verified medical practitioners.
            </p>
          </div>

          {/* Educational MCI / NMC Notice */}
          <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-950 border border-slate-800/80 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 text-indigo-400 font-bold">
              <Sparkles size={14} />
              <span>What is an MCI / NMC Registration Number?</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              The <strong>National Medical Commission (NMC)</strong> (formerly Medical Council of India - MCI) assigns a unique medical council registration number to all licensed doctors in India. Licensed doctors authenticate with their registration number.
            </p>
          </div>

          {/* Quick Preset Selector for Live Demo & Viva */}
          <div className="space-y-2 pt-1">
            <span className="text-[11px] text-slate-400 block font-semibold">
              Select or Quick-Fill a Licensed Practitioner:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setInputDoctorName('Dr. Sameer Gupta, MD')
                  setInputLicense('MCI-2018-8842')
                  setInputHospital('Apollo Super Speciality Hospital')
                  setInputSpecialization('Emergency Trauma & Critical Care')
                }}
                className="px-2.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800/90 border border-slate-800 hover:border-indigo-500/50 text-left transition group"
              >
                <span className="font-bold text-white text-xs block group-hover:text-indigo-300">Dr. Sameer Gupta</span>
                <span className="text-[10px] text-slate-400 block font-mono">MCI-2018-8842</span>
                <span className="text-[10px] text-slate-500 block truncate">Apollo Trauma</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setInputDoctorName('Dr. Varun Saini, MD')
                  setInputLicense('NMC-2023-9910')
                  setInputHospital('AIIMS Trauma Center, New Delhi')
                  setInputSpecialization('Emergency Medicine & Trauma')
                }}
                className="px-2.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800/90 border border-slate-800 hover:border-emerald-500/50 text-left transition group"
              >
                <span className="font-bold text-white text-xs block group-hover:text-emerald-300">Dr. Varun Saini</span>
                <span className="text-[10px] text-slate-400 block font-mono">NMC-2023-9910</span>
                <span className="text-[10px] text-slate-500 block truncate">AIIMS Trauma</span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleDoctorLoginSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <UserCheck size={14} className="text-indigo-400" /> Doctor Full Name & Degree
                </label>
                <input
                  type="text"
                  value={inputDoctorName}
                  onChange={e => setInputDoctorName(e.target.value)}
                  placeholder="e.g. Dr. Sameer Gupta, MD"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <KeyRound size={14} className="text-indigo-400" /> Medical Reg No. (MCI/NMC)
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">Required</span>
                </label>
                <input
                  type="text"
                  value={inputLicense}
                  onChange={e => setInputLicense(e.target.value)}
                  placeholder="e.g. MCI-2018-8842 or NMC-9142"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Building2 size={14} className="text-indigo-400" /> Hospital / Trauma Center
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">Required</span>
                </label>
                <input
                  type="text"
                  value={inputHospital}
                  onChange={e => setInputHospital(e.target.value)}
                  placeholder="e.g. Apollo Super Speciality Hospital"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Stethoscope size={14} className="text-indigo-400" /> Department / Specialization
                </label>
                <input
                  type="text"
                  value={inputSpecialization}
                  onChange={e => setInputSpecialization(e.target.value)}
                  placeholder="e.g. Emergency Trauma & Critical Care"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!inputLicense.trim() || !inputHospital.trim()}
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition active:scale-95"
            >
              <UserCheck size={16} />
              <span>Verify Medical Credentials & Access Clinical Portal</span>
            </button>
          </form>

          {/* Security Note */}
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] text-slate-400 flex items-center justify-between">
            <span>Every clinical consultation is logged in the patient's immutable audit trail.</span>
            <span className="text-indigo-400 font-bold">ABDM Aligned</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 p-4 sm:p-6 md:p-8 space-y-6">
      {/* Doctor Header Banner with MCI Badge */}
      <div className="max-w-6xl mx-auto bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-md shadow-indigo-600/10">
            <Stethoscope size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">{doctor.name}</h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                <ShieldCheck size={13} /> MCI Verified Doctor
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {doctor.specialization} • Reg # <span className="font-mono text-indigo-300 font-bold">{doctor.medicalRegId}</span> • {doctor.hospital}
            </p>
          </div>
        </div>

        {/* Action Shortcuts */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGcsModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-2xl text-xs font-bold transition shadow-sm"
          >
            <Calculator size={14} className="text-indigo-400" />
            <span>GCS Trauma Calculator</span>
          </button>

          <button
            onClick={() => {
              setIsConsentVerified(false)
              setEnteredOtp('')
              setIsOtpRequested(false)
              logoutDoctor()
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-red-950/40 text-slate-400 hover:text-red-300 border border-slate-800 hover:border-red-500/40 rounded-2xl text-xs font-semibold transition"
            title="Sign out of doctor session and switch practitioner"
          >
            <LogOut size={13} />
            <span>Sign Out / Switch Doctor</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Patient Search & Emergency Summary */}
        <div className="space-y-6">
          {/* Patient Lookup Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Search size={16} className="text-indigo-400" /> Patient Lookup
              </h2>
              <button
                type="button"
                onClick={() => setShowRegisterPatientModal(true)}
                className="px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 rounded-lg text-[11px] font-bold flex items-center gap-1 transition"
              >
                <PlusCircle size={12} /> New ER Patient
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Search by Patient ID, Name, or Email</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleLookup(searchQuery)
                    }
                  }}
                  placeholder="e.g. RQV-8821, Varun, or email"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => handleLookup(searchQuery)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold"
                >
                  Lookup
                </button>
              </div>
            </div>

            {/* Registered ER Patients Selector */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] text-slate-300 block font-semibold">
                Registered Hospital Patients ({allPatients.length}):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {allPatients.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSearchQuery(p.id)
                      handleLookup(p.id)
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition ${
                      activeCaseId === p.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {p.id} ({p.name.replace(/^(Dr\.|Col\.)\s*/, '').split(' ')[0]})
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 leading-snug">
                Doctors can search any registered patient or click <strong>+ New ER Patient</strong> when an unregistered victim arrives.
              </p>
            </div>
          </div>

          {/* Quick Emergency Vitals Layer */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs text-slate-400 font-mono font-bold">{currentPatient.id}</span>
                <h3 className="text-lg font-bold text-white">{currentPatient.name}</h3>
                <p className="text-xs text-slate-400">{currentPatient.age} Yrs • {currentPatient.gender}</p>
              </div>
              <div className="text-center px-3.5 py-1.5 rounded-2xl bg-red-600/20 border border-red-500/40">
                <span className="text-[10px] text-red-300 font-bold block uppercase">Blood</span>
                <span className="text-2xl font-black text-red-400">{currentPatient.bloodGroup}</span>
              </div>
            </div>

            {/* Critical Allergies */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                <AlertTriangle size={14} /> Lethal Drug Allergies
              </span>
              <div className="space-y-1.5">
                {currentPatient.criticalAllergies.map((allergy, i) => (
                  <div key={i} className="text-xs p-2.5 rounded-xl bg-red-950/40 border border-red-500/20 text-red-200 font-medium">
                    • {allergy}
                  </div>
                ))}
              </div>
            </div>

            {/* Chronic Conditions */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Chronic Medical Conditions
              </span>
              <ul className="text-xs space-y-1.5 text-slate-300">
                {currentPatient.chronicConditions.map((cond, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>{cond}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column: Encrypted Clinical History with OTP Verification */}
        <div className="lg:col-span-2 space-y-6">
          {/* OTP Consent Barrier Card */}
          {!isConsentVerified ? (
            <div className="bg-slate-900/90 border-2 border-dashed border-indigo-500/40 rounded-3xl p-8 shadow-xl text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mx-auto text-indigo-400">
                <Lock size={32} />
              </div>

              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-xl font-bold text-white">Confidential Medical History Locked</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Under patient data sovereignty protocols, past surgical summaries, imaging reports, and prescriptions require patient two-factor consent verification.
                </p>
              </div>

              {!isOtpRequested ? (
                <div className="space-y-3">
                  <button
                    onClick={handleRequestOtp}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition-all active:scale-95"
                  >
                    <KeyRound size={17} /> Request 2FA Consent OTP
                  </button>
                  <p className="text-[11px] text-slate-500">
                    8-digit verification OTP will be sent to the patient / guardian email address.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleVerifyOtp} className="max-w-md mx-auto space-y-4">
                  {/* Guardian 2FA Email Verification Card */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 text-left space-y-2.5 shadow-inner">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono text-emerald-400 font-bold flex items-center gap-1.5">
                        <Smartphone size={13} className="text-emerald-400" /> 2FA Email Consent • OTP Dispatched
                      </span>
                      <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                        OTP Sent
                      </span>
                    </div>
                    <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed space-y-1">
                      <p>
                        A real-time consent OTP has been sent to the patient's registered guardian email:
                      </p>
                      <p className="font-mono text-emerald-400 font-bold">
                        📧 {currentPatient.emergencyContacts?.[0]?.email || currentPatient.email || 'varunsaini1410@gmail.com'}
                      </p>
                      <p className="text-[11px] text-slate-400 italic pt-1">
                        Ask the patient or guardian for the code received in their email inbox to unlock history for 15 minutes.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-xs text-slate-300 font-bold flex items-center justify-between">
                      <span>Enter Consent Code:</span>
                      <span className="text-[10px] font-mono text-slate-500">8-Digit Email OTP</span>
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      value={enteredOtp}
                      onChange={e => setEnteredOtp(e.target.value.replace(/[^0-9a-zA-Z]/g, ''))}
                      placeholder="Enter code from email"
                      className="w-full text-center text-2xl tracking-[0.25em] font-mono font-bold bg-slate-950 border border-indigo-500/60 rounded-xl py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner"
                      autoFocus
                    />
                    <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                      <span>Didn't receive the email code?</span>
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={isResending}
                        className="text-indigo-400 hover:text-indigo-300 font-bold hover:underline flex items-center gap-1 transition disabled:opacity-50"
                      >
                        <RotateCw size={12} className={isResending ? 'animate-spin text-indigo-300' : ''} />
                        <span>{resendNotice ? '✓ New OTP Sent!' : isResending ? 'Sending...' : 'Resend OTP'}</span>
                      </button>
                    </div>
                    {otpError && <p className="text-xs text-red-400 font-medium">{otpError}</p>}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    {(currentPatient.emergencyContacts?.[0]?.email || currentPatient.email || 'varunsaini1410@gmail.com')
                      .trim()
                      .toLowerCase() !== 'varunsaini1410@gmail.com' && (
                      <button
                        type="button"
                        onClick={() => setEnteredOtp('482910')}
                        className="px-4 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                        title="Auto-fill sample patient verification code (482910)"
                      >
                        <Sparkles size={14} /> Demo Fill (Sample ID)
                      </button>
                    )}
                    <button
                      type="submit"
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition active:scale-95"
                    >
                      <Unlock size={15} />
                      <span>Verify & Decrypt Records</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            /* Decrypted Clinical Vault */
            <div className="space-y-6">
              {/* Access Consent Active Ribbon with Live Countdown */}
              <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-lg">
                <div>
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <Unlock size={16} />
                    <span>Clinical Records Decrypted • OTP Consent Window: <strong className="font-mono text-white text-sm ml-1">{formatTimer(sessionSeconds)}</strong></span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                    ⚡ Logged to Supabase Cloud PostgreSQL • MCI Registry: {doctor.medicalRegId}
                  </span>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition active:scale-95 flex-shrink-0"
                >
                  <PlusCircle size={14} /> Add Consultation Note & Rx
                </button>
              </div>

              {/* Patient Records List */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <FileText size={16} className="text-indigo-400" /> Patient Medical History ({(currentPatient.medicalRecords || []).length} Records)
                </h3>

                <div className="space-y-3">
                  {(currentPatient.medicalRecords || []).map(rec => (
                    <div
                      key={rec.id}
                      className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition space-y-2.5 shadow-lg"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                              {rec.category.replace('_', ' ')}
                            </span>
                            {rec.fileUrl && rec.fileUrl !== '#' && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold flex items-center gap-1">
                                <Paperclip size={10} /> Attachment
                              </span>
                            )}
                            <span className="text-xs text-slate-400 font-mono">{rec.date}</span>
                          </div>
                          <h4 className="text-base font-bold text-white mt-1.5">{rec.title}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Attending: {rec.doctorName} • {rec.hospitalName}
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setPreviewRecord(rec)
                            setZoomLevel(1)
                            setInvertContrast(false)
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 border border-slate-700"
                        >
                          <Eye size={13} /> View Scan / Report
                        </button>
                      </div>

                      <p className="text-xs text-slate-300 bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 leading-relaxed font-sans whitespace-pre-line">
                        {rec.notes}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Consultation Modal with Interactive Safety Copilot */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle size={18} className="text-indigo-400" /> New Consultation Note & Rx Composer
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveConsultation} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-semibold">Diagnosis / Assessment Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acute Trauma Post-Stabilization Plan"
                  value={recordTitle}
                  onChange={e => setRecordTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Medication Input with Live Allergy Checker */}
              <div className="space-y-1.5 p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-indigo-300 font-bold flex items-center gap-1.5">
                    <Pill size={14} /> Prescribed Drug & Antibiotic
                  </label>
                  <span className="text-[10px] text-slate-400">Clinical Cross-Check Active</span>
                </div>

                <input
                  type="text"
                  placeholder="e.g. Augmentin 625mg / Ibuprofen 400mg / Ciprofloxacin 500mg"
                  value={prescribedDrugInput}
                  onChange={e => setPrescribedDrugInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />

                {/* Conflict Banner */}
                {detectedConflict && (
                  <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/60 text-red-200 text-xs space-y-1 animate-pulse">
                    <div className="flex items-center gap-2 font-bold text-red-400">
                      <ShieldAlert size={16} />
                      <span>CLINICAL CONTRAINDICATION DETECTED</span>
                    </div>
                    <p className="font-semibold">{detectedConflict.matchedReason}</p>
                    <p className="text-[11px] text-emerald-300 pt-0.5">
                      💡 <strong>Recommended Safe Alternative:</strong> {detectedConflict.safeAlternative}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-300 font-semibold">Category</label>
                  <select
                    value={recordCategory}
                    onChange={e => setRecordCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="PRESCRIPTION">Prescription</option>
                    <option value="LAB_REPORT">Lab Report</option>
                    <option value="SURGERY">Surgery Summary</option>
                    <option value="DISCHARGE_SUMMARY">Discharge Summary</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-300 font-semibold">Attending Doctor</label>
                  <input
                    type="text"
                    disabled
                    value={doctor.name}
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-semibold">Clinical Observations, Dosages & Guidance</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Detail prescribed dosages, frequency, and care instructions..."
                  value={recordNotes}
                  onChange={e => setRecordNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none font-sans"
                />
              </div>

              {/* Diagnostic Scan / Radiology Attachment */}
              <div className="space-y-2 p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-slate-300 font-semibold flex items-center gap-1.5">
                    <Paperclip size={14} className="text-indigo-400" /> Attach Scan / Pathology Image (Optional)
                  </label>
                  {scanFileUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setScanFileUrl('')
                        setScanFileName('')
                      }}
                      className="text-[11px] text-red-400 hover:text-red-300 font-semibold"
                    >
                      ✕ Remove Attachment
                    </button>
                  )}
                </div>

                {scanFileUrl ? (
                  <div className="flex items-center gap-3 p-2 bg-indigo-950/30 border border-indigo-500/30 rounded-xl">
                    {scanFileUrl.startsWith('data:application/pdf') ? (
                      <div className="w-12 h-12 rounded-lg border border-indigo-500/50 bg-slate-900 flex items-center justify-center text-indigo-400 text-[10px] font-mono font-bold">
                        PDF
                      </div>
                    ) : (
                      <img
                        src={scanFileUrl}
                        alt="Scan thumbnail"
                        className="w-12 h-12 object-cover rounded-lg border border-indigo-500/50 bg-black"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white truncate">{scanFileName || 'Attached Diagnostic Scan'}</p>
                      <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 size={11} /> Ready to save & encrypt in ResQVault
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-slate-700 hover:border-indigo-500 bg-slate-900/50 cursor-pointer text-xs text-slate-300 hover:text-white transition">
                      <Upload size={14} className="text-indigo-400" />
                      <span>Choose Scan or Image</span>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={async e => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          setUploadError('')
                          const res = await readMedicalScanFile(file)
                          if (res.error) {
                            setUploadError(res.error)
                            return
                          }
                          if (res.dataUrl) {
                            setScanFileName(file.name)
                            setScanFileUrl(res.dataUrl)
                          }
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setUploadError('')
                        setScanFileUrl(SAMPLE_CT_SCAN_SVG)
                        setScanFileName('Abdominal_CT_Pelvis_Trauma_Scan.dcm')
                      }}
                      className="flex items-center justify-center gap-1.5 p-3 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900 text-xs text-slate-300 hover:text-indigo-300 transition"
                    >
                      <Sparkles size={13} className="text-indigo-400" />
                      <span>⚡ Attach Sample CT Scan</span>
                    </button>
                  </div>
                )}
                {uploadError && (
                  <p className="text-[11px] text-red-400 font-medium">{uploadError}</p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30"
                >
                  Sign & Save Clinical Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Glasgow Coma Scale (GCS) Calculator Modal */}
      {showGcsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Calculator size={18} className="text-indigo-400" /> Glasgow Coma Scale (GCS) Assessment
              </h3>
              <button onClick={() => setShowGcsModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Eye Opening */}
              <div className="space-y-1.5">
                <label className="text-slate-300 font-semibold">Eye Opening Response (E)</label>
                <select
                  value={gcsEye}
                  onChange={e => setGcsEye(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value={4}>4 - Spontaneous</option>
                  <option value={3}>3 - To Verbal Command</option>
                  <option value={2}>2 - To Pain Only</option>
                  <option value={1}>1 - No Response</option>
                </select>
              </div>

              {/* Verbal Response */}
              <div className="space-y-1.5">
                <label className="text-slate-300 font-semibold">Verbal Response (V)</label>
                <select
                  value={gcsVerbal}
                  onChange={e => setGcsVerbal(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value={5}>5 - Oriented and Converses</option>
                  <option value={4}>4 - Disoriented and Confused</option>
                  <option value={3}>3 - Inappropriate Words</option>
                  <option value={2}>2 - Incomprehensible Sounds</option>
                  <option value={1}>1 - No Verbal Response</option>
                </select>
              </div>

              {/* Motor Response */}
              <div className="space-y-1.5">
                <label className="text-slate-300 font-semibold">Motor Response (M)</label>
                <select
                  value={gcsMotor}
                  onChange={e => setGcsMotor(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value={6}>6 - Obeys Commands</option>
                  <option value={5}>5 - Localizes to Pain</option>
                  <option value={4}>4 - Flexion Withdrawal from Pain</option>
                  <option value={3}>3 - Abnormal Flexion (Decorticate)</option>
                  <option value={2}>2 - Extension (Decerebrate)</option>
                  <option value={1}>1 - No Motor Response</option>
                </select>
              </div>

              {/* Score Display */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 block font-mono">Calculated GCS Score</span>
                  <span className="text-2xl font-black text-white">{totalGcs} / 15</span>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    totalGcs <= 8
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : totalGcs <= 12
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  {totalGcs <= 8 ? 'Severe Traumatic Brain Injury' : totalGcs <= 12 ? 'Moderate TBI' : 'Mild / Alert'}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setRecordNotes(prev => `[GCS Score: ${totalGcs}/15 (E${gcsEye} V${gcsVerbal} M${gcsMotor})]\n` + prev)
                  setShowGcsModal(false)
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold"
              >
                Insert Score into Consultation Notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category-Smart Diagnostic Scan & Clinical Prescription Viewer */}
      {previewRecord && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[11px] text-indigo-400 font-mono uppercase tracking-wider font-bold flex items-center gap-1.5">
                  <ShieldCheck size={13} /> {previewRecord.category.replace('_', ' ')} • Certified ResQVault File
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">{previewRecord.title}</h3>
              </div>
              <button
                onClick={() => setPreviewRecord(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* CASE 1: Clinical Prescription Slip (Rx) */}
            {previewRecord.category === 'PRESCRIPTION' ? (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 text-slate-100 shadow-inner">
                {/* Hospital Letterhead */}
                <div className="border-b border-slate-800 pb-3 flex items-start justify-between">
                  <div>
                    <h4 className="text-sm sm:text-base font-black text-indigo-300 uppercase tracking-wide">
                      {previewRecord.hospitalName}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Attending Doctor: <strong>{previewRecord.doctorName}</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                      Digitally Verified
                    </span>
                    <p className="text-[11px] text-slate-400 font-mono mt-1">Date: {previewRecord.date}</p>
                  </div>
                </div>

                {/* Patient Information Strip */}
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Patient Name</span>
                    <strong className="text-white">{currentPatient.name}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Patient ID</span>
                    <strong className="text-indigo-400 font-mono">{currentPatient.id}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Age / Gender</span>
                    <strong className="text-white">{currentPatient.age} Yrs • {currentPatient.gender}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Blood Group</span>
                    <strong className="text-red-400">{currentPatient.bloodGroup}</strong>
                  </div>
                </div>

                {/* Classical Rx Script Area */}
                <div className="py-2 space-y-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-serif font-black text-indigo-400 leading-none">℞</span>
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Prescribed Regimen & Instructions
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs sm:text-sm text-slate-200 leading-relaxed font-sans whitespace-pre-line shadow-sm">
                    {previewRecord.notes}
                  </div>
                </div>

                {/* Attached Scan / Document on Prescription if uploaded */}
                {previewRecord.fileUrl && previewRecord.fileUrl !== '#' && (
                  <div className="space-y-2 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                        <Paperclip size={13} /> Attached Scan / Document
                      </span>
                      {!previewRecord.fileUrl.startsWith('data:application/pdf') && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setInvertContrast(!invertContrast)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-semibold"
                          >
                            Invert: {invertContrast ? 'ON' : 'OFF'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setZoomLevel(prev => (prev === 1 ? 1.25 : 1))}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-semibold"
                          >
                            Zoom {zoomLevel}x
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center">
                      {previewRecord.fileUrl.startsWith('data:application/pdf') ? (
                        <iframe
                          src={previewRecord.fileUrl}
                          title="Attached Prescription Document"
                          className="w-full h-72 rounded-lg bg-white"
                        />
                      ) : (
                        <img
                          src={previewRecord.fileUrl}
                          alt="Attached Prescription Document"
                          className="max-h-72 w-full object-contain rounded-lg transition-all duration-300"
                          style={{
                            transform: `scale(${zoomLevel})`,
                            filter: invertContrast ? 'invert(1) hue-rotate(180deg)' : 'none'
                          }}
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Official Electronic Verification Stamp */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5 text-emerald-400 font-medium text-[11px]">
                    <CheckCircle2 size={13} /> Digitally Signed & Encrypted under DPDP Act 2023 §7(a)
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">MCI Verified Practitioner</span>
                </div>
              </div>
            ) : (
              /* CASE 2: Radiology PACS DICOM Workstation (CT Scans, Surgeries, Lab Scans) */
              <div className="space-y-3">
                {/* Diagnostic Viewer Controls */}
                <div className="flex items-center justify-between bg-slate-950 border border-slate-800 px-3.5 py-2.5 rounded-xl text-xs">
                  <span className="text-slate-400 font-mono font-medium flex items-center gap-1.5">
                    <ImageIcon size={14} className="text-indigo-400" /> DICOM PACS Radiology Station v2.4
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInvertContrast(!invertContrast)}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition"
                    >
                      Invert Contrast: <strong>{invertContrast ? 'ON' : 'OFF'}</strong>
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => (prev === 1 ? 1.25 : 1))}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs flex items-center gap-1 font-semibold transition"
                    >
                      <ZoomIn size={12} /> Zoom {zoomLevel}x
                    </button>
                  </div>
                </div>

                {/* Visual Medical Imaging Workstation */}
                <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center min-h-[260px] relative">
                  {(() => {
                    const scanSrc =
                      previewRecord.fileUrl && previewRecord.fileUrl !== '#'
                        ? previewRecord.fileUrl
                        : previewRecord.category === 'SURGERY'
                        ? SAMPLE_SURGERY_LAPAROSCOPY_SVG
                        : SAMPLE_CT_SCAN_SVG

                    return scanSrc.startsWith('data:application/pdf') ? (
                      <iframe
                        src={scanSrc}
                        title="Medical PDF Document"
                        className="w-full h-80 rounded-xl border border-slate-800 bg-white"
                      />
                    ) : (
                      <div
                        className="transition-all duration-300 flex items-center justify-center w-full"
                        style={{
                          transform: `scale(${zoomLevel})`,
                          filter: invertContrast ? 'invert(1) hue-rotate(180deg)' : 'none'
                        }}
                      >
                        <img
                          src={scanSrc}
                          alt="Medical Radiography / Pathology Scan"
                          className="max-h-72 w-full object-contain rounded-xl border border-slate-800 shadow-xl"
                        />
                      </div>
                    )
                  })()}
                </div>

                {/* Diagnostic Findings */}
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Radiological Assessment & Findings
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-line">
                    {previewRecord.notes}
                  </p>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs text-slate-400">
              <span>Doctor: <strong>{previewRecord.doctorName}</strong> • {previewRecord.hospitalName}</span>
              <button
                onClick={() => setPreviewRecord(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold"
              >
                Close Viewer
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ER New Patient Intake Modal (Doctor registers arriving patient) */}
      {showRegisterPatientModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <PlusCircle size={18} className="text-emerald-400" /> Quick ER Patient Intake
                </h3>
                <p className="text-[11px] text-slate-400">
                  5-second triage admission (nurse/reception can add optional email & history later).
                </p>
              </div>
              <button onClick={() => setShowRegisterPatientModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {/* 1-Click Unconscious Unknown Victim Shortcut */}
            <div className="p-3 rounded-2xl bg-red-950/30 border border-red-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-bold text-red-300">Unconscious Victim / No ID Yet?</div>
                <div className="text-[11px] text-slate-400">Open a chart immediately in 1 click without typing anything.</div>
              </div>
              <button
                type="button"
                onClick={() => admitErPatient(`Unknown ER Trauma #${Math.floor(100 + Math.random() * 900)}`)}
                className="px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold whitespace-nowrap flex-shrink-0 transition active:scale-95"
              >
                1-Tap Admit Unknown
              </button>
            </div>

            <form onSubmit={handleCreateErPatient} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold">Patient Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rohan Verma"
                    value={erName}
                    onChange={e => setErName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold">Blood Group</label>
                  <select
                    value={erBlood}
                    onChange={e => setErBlood(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold">Emergency Phone (Optional)</label>
                <input
                  type="text"
                  placeholder="+91... (leave blank if unknown)"
                  value={erGuardianPhone}
                  onChange={e => setErGuardianPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowMoreErFields(v => !v)}
                className="text-[11px] text-sky-400 hover:text-sky-300 font-semibold underline"
              >
                {showMoreErFields ? '− Hide Optional Reception / Allergy Fields' : '+ Add Allergies, Age, Email & Guardian Details (Optional)'}
              </button>

              {showMoreErFields && (
                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-slate-300 font-semibold">Age</label>
                      <input
                        type="number"
                        min={0}
                        max={130}
                        value={erAge}
                        onChange={e => setErAge(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-300 font-semibold">Gender</label>
                      <select
                        value={erGender}
                        onChange={e => setErGender(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-300 font-semibold">Patient Email</label>
                      <input
                        type="email"
                        placeholder="optional@email.com"
                        value={erEmail}
                        onChange={e => setErEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-slate-300 font-semibold">Critical Allergies</label>
                      <input
                        type="text"
                        placeholder="e.g. Penicillin, Sulfa"
                        value={erAllergies}
                        onChange={e => setErAllergies(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-300 font-semibold">Chronic Conditions / Implants</label>
                      <input
                        type="text"
                        placeholder="e.g. Cardiac Pacemaker, Asthma"
                        value={erConditions}
                        onChange={e => setErConditions(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-slate-300 font-semibold">Guardian Name</label>
                      <input
                        type="text"
                        placeholder="Family Name"
                        value={erGuardianName}
                        onChange={e => setErGuardianName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-300 font-semibold">Guardian Email</label>
                      <input
                        type="email"
                        placeholder="guardian@email.com"
                        value={erGuardianEmail}
                        onChange={e => setErGuardianEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRegisterPatientModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold"
                >
                  Quick Admit & Open Chart
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

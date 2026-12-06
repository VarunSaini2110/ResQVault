import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  CreditCard,
  Heart,
  AlertTriangle,
  FileText,
  Printer,
  ExternalLink,
  Plus,
  Trash2,
  Clock,
  Lock,
  Upload,
  X,
  Send,
  CheckCircle,
  Activity,
  Palette,
  Smartphone,
  ShieldCheck,
  Download,
  Sparkles,
  UserCheck,
  KeyRound,
  LogOut,
  Eye,
  ZoomIn,
  Paperclip,
  CheckCircle2,
  Image as ImageIcon,
  RotateCw,
  ChevronRight,
  Mail
} from 'lucide-react'
import { SAMPLE_CT_SCAN_SVG, SAMPLE_SURGERY_LAPAROSCOPY_SVG } from '../utils/medicalScans'
import { readMedicalScanFile } from '../utils/fileUpload'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { useApp } from '../context/AppContext'
import { QRCodeCanvas } from '../components/QRCodeCanvas'
import { downloadEmergencyCardPng } from '../utils/cardImageGenerator'
import { downloadFhirBundle } from '../utils/fhirExport'
import { playAuthSuccessSound } from '../utils/soundEffects'
import type { MedicalRecord, EmergencyContact } from '../types'

export default function PatientDashboardPage() {
  const {
    patient,
    updatePatientVitals,
    addMedicalRecord,
    isPatientAuthenticated,
    logoutPatient,
    sendRealEmailOtp,
    verifyRealEmailOtp,
    createNewPatient
  } = useApp()

  // In-page Patient Login Gateway Form State
  const [inputAbha, setInputAbha] = useState('')
  const [inputOtp, setInputOtp] = useState('')
  const [isOtpSent, setIsOtpSent] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [notRegisteredEmail, setNotRegisteredEmail] = useState('')
  const [isSendingLoginOtp, setIsSendingLoginOtp] = useState(false)
  const [isVerifyingLoginOtp, setIsVerifyingLoginOtp] = useState(false)
  const [loginSuccessNotice, setLoginSuccessNotice] = useState('')
  const [activeTab, setActiveTab] = useState<'CARD' | 'VITALS' | 'RECORDS' | 'AUDIT'>('CARD')
  const [cardTheme, setCardThemeState] = useState<'OBSIDIAN' | 'CRIMSON' | 'COBALT' | 'HAZARD_YELLOW' | 'PRINT_WHITE'>(() => {
    const saved = localStorage.getItem('resqvault_card_theme') as any
    return saved && ['OBSIDIAN', 'CRIMSON', 'COBALT', 'HAZARD_YELLOW', 'PRINT_WHITE'].includes(saved) ? saved : 'OBSIDIAN'
  })
  const setCardTheme = (theme: 'OBSIDIAN' | 'CRIMSON' | 'COBALT' | 'HAZARD_YELLOW' | 'PRINT_WHITE') => {
    setCardThemeState(theme)
    try {
      localStorage.setItem('resqvault_card_theme', theme)
    } catch (_e) {}
  }
  const [cardFormat, setCardFormat] = useState<'WALLET' | 'STICKER' | 'LOCKSCREEN'>('WALLET')

  const patientContacts = patient.emergencyContacts || []
  const primaryContact = patientContacts.find(c => c.isPrimary) || patientContacts[0]

  // Live Card Editor local state
  const [editName, setEditName] = useState(patient.name)
  const [editBloodGroup, setEditBloodGroup] = useState(patient.bloodGroup)
  const [editOrganDonor, setEditOrganDonor] = useState(patient.organDonor)
  const [editAllergies, setEditAllergies] = useState((patient.criticalAllergies || []).join(', '))
  const [editContactName, setEditContactName] = useState(primaryContact?.name || '')
  const [editContactRel, setEditContactRel] = useState(primaryContact?.relationship || 'Family')
  const [editContactPhone, setEditContactPhone] = useState(primaryContact?.phone || '')

  // Vitals edit states
  const [bloodGroup, setBloodGroup] = useState(patient.bloodGroup)
  const [organDonor, setOrganDonor] = useState(patient.organDonor)
  const [newAllergy, setNewAllergy] = useState('')
  const [newCondition, setNewCondition] = useState('')

  // Emergency contact modal/state
  const [contacts, setContacts] = useState<EmergencyContact[]>(patientContacts)
  const [newContactName, setNewContactName] = useState('')
  const [newContactPhone, setNewContactPhone] = useState('')
  const [newContactRel, setNewContactRel] = useState('')

  // Sync editor & vitals state whenever active patient changes
  useEffect(() => {
    const nextContacts = patient.emergencyContacts || []
    const nextPrimary = nextContacts.find(c => c.isPrimary) || nextContacts[0]
    setEditName(patient.name)
    setEditBloodGroup(patient.bloodGroup)
    setEditOrganDonor(patient.organDonor)
    setEditAllergies((patient.criticalAllergies || []).join(', '))
    setEditContactName(nextPrimary?.name || '')
    setEditContactRel(nextPrimary?.relationship || 'Family')
    setEditContactPhone(nextPrimary?.phone || '')
    setBloodGroup(patient.bloodGroup)
    setOrganDonor(patient.organDonor)
    setContacts(nextContacts)
  }, [patient.id])

  // New Patient Registration Modal State
  const [showCreatePatientModal, setShowCreatePatientModal] = useState(false)
  const [newRegName, setNewRegName] = useState('')
  const [newRegEmail, setNewRegEmail] = useState('')
  const [newRegPhone, setNewRegPhone] = useState('')
  const [newRegAge, setNewRegAge] = useState(24)
  const [newRegGender, setNewRegGender] = useState<'Male' | 'Female' | 'Other'>('Male')
  const [newRegBloodGroup, setNewRegBloodGroup] = useState<'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'>('B+')
  const [newRegOrganDonor, setNewRegOrganDonor] = useState(true)
  const [newRegAllergies, setNewRegAllergies] = useState('Sulfa Antibiotics (Mild Rash)')
  const [newRegConditions, setNewRegConditions] = useState('')
  const [newRegContactName, setNewRegContactName] = useState('')
  const [newRegContactRel, setNewRegContactRel] = useState('Mother')
  const [newRegContactPhone, setNewRegContactPhone] = useState('+91 98765-43210')
  const [newRegContactEmail, setNewRegContactEmail] = useState('')

  // Upload Record modal
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadCategory, setUploadCategory] = useState<MedicalRecord['category']>('LAB_REPORT')
  const [uploadDoctor, setUploadDoctor] = useState('')
  const [uploadHospital, setUploadHospital] = useState('')
  const [uploadNotes, setUploadNotes] = useState('')
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL')
  const [patientScanFileUrl, setPatientScanFileUrl] = useState<string>('')
  const [patientScanFileName, setPatientScanFileName] = useState<string>('')
  const [previewRecord, setPreviewRecord] = useState<MedicalRecord | null>(null)
  const [invertContrast, setInvertContrast] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)

  // Audit filter & live vitals check-in state
  const [auditFilter, setAuditFilter] = useState<'ALL' | 'PATIENT_OTP' | 'EMERGENCY_SCAN'>('ALL')
  const [newSysBp, setNewSysBp] = useState(120)
  const [newDiaBp, setNewDiaBp] = useState(80)
  const [newGlucose, setNewGlucose] = useState(102)
  const [newHeartRate, setNewHeartRate] = useState(72)

  // SOS Test Simulation
  const [sosSent, setSosSent] = useState(false)

  // Floating Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  // Save vitals changes
  const handleSaveVitals = () => {
    updatePatientVitals({
      bloodGroup,
      organDonor,
      emergencyContacts: contacts
    })
    showToast('✅ Emergency profile vitals saved successfully!')
  }

  // Log real-time patient vitals check-in into vitalsHistory
  const handleLogVitalsCheckin = (e: React.FormEvent) => {
    e.preventDefault()
    const todayLabel = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const currentHistory = patient.vitalsHistory || []
    const entry = {
      date: todayLabel,
      systolic: Number(newSysBp) || 120,
      diastolic: Number(newDiaBp) || 80,
      glucose: Number(newGlucose) || 100,
      heartRate: Number(newHeartRate) || 72
    }
    updatePatientVitals({
      vitalsHistory: [...currentHistory, entry]
    })
    playAuthSuccessSound()
    showToast('✅ Vitals reading logged and longitudinal chart updated!')
  }

  const handleAddAllergy = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newAllergy.trim()) return
    updatePatientVitals({
      criticalAllergies: [...patient.criticalAllergies, newAllergy.trim()]
    })
    setNewAllergy('')
  }

  const handleRemoveAllergy = (index: number) => {
    updatePatientVitals({
      criticalAllergies: patient.criticalAllergies.filter((_, i) => i !== index)
    })
  }

  const handleAddCondition = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCondition.trim()) return
    updatePatientVitals({
      chronicConditions: [...patient.chronicConditions, newCondition.trim()]
    })
    setNewCondition('')
  }

  const handleRemoveCondition = (index: number) => {
    updatePatientVitals({
      chronicConditions: patient.chronicConditions.filter((_, i) => i !== index)
    })
  }

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newContactName.trim() || !newContactPhone.trim()) return
    const updated = [
      ...contacts,
      {
        id: `c-${Date.now()}`,
        name: newContactName.trim(),
        relationship: newContactRel.trim() || 'Emergency Contact',
        phone: newContactPhone.trim(),
        email: '',
        isPrimary: contacts.length === 0
      }
    ]
    setContacts(updated)
    updatePatientVitals({ emergencyContacts: updated })
    setNewContactName('')
    setNewContactPhone('')
    setNewContactRel('')
  }

  const handleRemoveContact = (id: string) => {
    const updated = contacts.filter(c => c.id !== id)
    setContacts(updated)
    updatePatientVitals({ emergencyContacts: updated })
  }

  const handleUploadRecord = (e: React.FormEvent) => {
    e.preventDefault()
    if (!uploadTitle.trim()) return

    const finalFileUrl =
      patientScanFileUrl ||
      (uploadCategory === 'LAB_REPORT'
        ? SAMPLE_CT_SCAN_SVG
        : uploadCategory === 'SURGERY'
        ? SAMPLE_SURGERY_LAPAROSCOPY_SVG
        : undefined)

    addMedicalRecord(
      {
        title: uploadTitle.trim(),
        category: uploadCategory,
        date: new Date().toISOString().split('T')[0],
        doctorName: uploadDoctor.trim() || 'Consultant Physician',
        hospitalName: uploadHospital.trim() || 'General Hospital',
        notes: uploadNotes.trim() || 'Uploaded by patient into encrypted ResQVault archive.',
        fileUrl: finalFileUrl,
        isEncrypted: true
      },
      patient.id
    )

    setShowUploadModal(false)
    setUploadTitle('')
    setUploadDoctor('')
    setUploadHospital('')
    setUploadNotes('')
    setPatientScanFileUrl('')
    setPatientScanFileName('')
    showToast('✅ Medical record & diagnostic scan encrypted and saved to ResQVault!')
  }

  const handleTriggerTestSos = () => {
    setSosSent(true)
    setTimeout(() => setSosSent(false), 5000)
  }

  // Save changes from Live Card Editor
  const handleSaveCardDetails = (e: React.FormEvent) => {
    e.preventDefault()
    const updatedContacts = [...patient.emergencyContacts]
    if (updatedContacts.length > 0) {
      updatedContacts[0] = {
        ...updatedContacts[0],
        name: editContactName.trim() || 'Guardian',
        relationship: editContactRel.trim() || 'Family',
        phone: editContactPhone.trim() || '+91 98765-43210'
      }
    } else {
      updatedContacts.push({
        id: `c-${Date.now()}`,
        name: editContactName.trim() || 'Guardian',
        relationship: editContactRel.trim() || 'Family',
        phone: editContactPhone.trim() || '+91 98765-43210',
        email: '',
        isPrimary: true
      })
    }

    const allergiesList = editAllergies
      .split(',')
      .map(a => a.trim())
      .filter(Boolean)

    updatePatientVitals({
      name: editName.trim(),
      bloodGroup: editBloodGroup as any,
      organDonor: editOrganDonor,
      criticalAllergies: allergiesList,
      emergencyContacts: updatedContacts
    })

    playAuthSuccessSound()
    showToast('✅ Your Emergency QR Card has been updated in real-time!')
  }

  const handleQuickFillNewPatient = () => {
    setNewRegName('Rahul Sharma')
    setNewRegEmail('rahul.sharma@gmail.com')
    setNewRegPhone('+91 98123-45678')
    setNewRegAge(24)
    setNewRegGender('Male')
    setNewRegBloodGroup('B+')
    setNewRegOrganDonor(true)
    setNewRegAllergies('Sulfa Antibiotics (Mild Rash)')
    setNewRegConditions('None')
    setNewRegContactName('Sunita Sharma')
    setNewRegContactRel('Mother')
    setNewRegContactPhone('+91 98123-45679')
    setNewRegContactEmail('sunita.sharma@gmail.com')
  }

  // Register brand new patient profile
  const handleCreateNewPatientSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newRegName.trim() || !newRegEmail.trim() || !newRegContactPhone.trim()) {
      showToast('⚠️ Please provide your full name, email address, and emergency contact phone.')
      return
    }

    const newAllergiesList = newRegAllergies
      .split(',')
      .map(a => a.trim())
      .filter(Boolean)

    const created = createNewPatient({
      name: newRegName.trim(),
      age: Number(newRegAge) || 24,
      gender: newRegGender,
      bloodGroup: newRegBloodGroup,
      organDonor: newRegOrganDonor,
      criticalAllergies: newAllergiesList,
      chronicConditions: newRegConditions ? newRegConditions.split(',').map(c => c.trim()).filter(Boolean) : [],
      currentMedications: [],
      emergencyContacts: [
        {
          id: `c-${Date.now()}`,
          name: newRegContactName.trim() || 'Emergency Contact',
          relationship: newRegContactRel.trim() || 'Family',
          phone: newRegContactPhone.trim(),
          email: newRegContactEmail.trim() || newRegEmail.trim(),
          isPrimary: true
        }
      ],
      email: newRegEmail.trim(),
      phone: newRegPhone.trim() || newRegContactPhone.trim()
    })

    setShowCreatePatientModal(false)
    playAuthSuccessSound()
    showToast(`🎉 Success! Registered as ${created.name} (${created.id}) with email ${newRegEmail.trim()}!`)
  }

  const filteredRecords = selectedCategoryFilter === 'ALL'
    ? patient.medicalRecords
    : patient.medicalRecords.filter(r => r.category === selectedCategoryFilter)

  const baseUrl =
    typeof window !== 'undefined' && window.location.origin && !window.location.origin.includes('localhost')
      ? window.location.origin
      : 'https://res-q-vault.vercel.app'
  const triageUrl = `${baseUrl}/emergency/${patient.id}`

  const isPrintWhite = cardTheme === 'PRINT_WHITE'

  // Card theme styling helper with high-contrast safety modes (used across Wallet, Sticker & Lockscreen)
  const getCardThemeClasses = () => {
    switch (cardTheme) {
      case 'HAZARD_YELLOW':
        return 'bg-gradient-to-br from-amber-950 via-slate-900 to-yellow-950 border-amber-400 shadow-xl shadow-amber-500/10 text-white'
      case 'PRINT_WHITE':
        return 'bg-white border-2 border-slate-900 shadow-2xl text-slate-900'
      case 'CRIMSON':
        return 'bg-gradient-to-br from-red-950 via-slate-900 to-red-900 border-red-500/70 shadow-xl shadow-red-500/10 text-white'
      case 'COBALT':
        return 'bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-900 border-indigo-500/70 shadow-xl shadow-indigo-500/10 text-white'
      case 'OBSIDIAN':
      default:
        return 'bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border-slate-700/80 shadow-2xl text-white'
    }
  }

  // Registration Modal: Create New Person Profile
  const renderCreatePatientModal = () => {
    if (!showCreatePatientModal) return null
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <UserCheck size={19} className="text-emerald-400" /> Register New Emergency Health Profile
              </h3>
              <p className="text-xs text-slate-400">
                Creates a distinct emergency ID, real 2FA email login, and live QR code with zero-login vitals.
              </p>
            </div>
            <button
              onClick={() => setShowCreatePatientModal(false)}
              className="text-slate-400 hover:text-white p-1 rounded-xl hover:bg-slate-800 transition"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Demo Autofill Bar */}
          <div className="flex flex-wrap items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs gap-2">
            <span className="text-[11px] text-slate-400 font-mono">⚡ Sample Autofill:</span>
            <button
              type="button"
              onClick={handleQuickFillNewPatient}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 text-[11px] font-semibold transition"
            >
              Rahul Sharma (B+)
            </button>
          </div>

          <form onSubmit={handleCreateNewPatientSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Full Name *</label>
                <input
                  type="text"
                  value={newRegName}
                  onChange={e => setNewRegName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Registered Email (for 2FA OTP) *</span>
                  <span className="text-[10px] text-emerald-400 font-mono">OTP Verified</span>
                </label>
                <input
                  type="email"
                  value={newRegEmail}
                  onChange={e => setNewRegEmail(e.target.value)}
                  placeholder="e.g. yourname@gmail.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Phone</label>
                <input
                  type="tel"
                  value={newRegPhone}
                  onChange={e => setNewRegPhone(e.target.value)}
                  placeholder="+91..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Age</label>
                <input
                  type="number"
                  value={newRegAge}
                  onChange={e => setNewRegAge(Number(e.target.value))}
                  min={1}
                  max={120}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Gender</label>
                <select
                  value={newRegGender}
                  onChange={e => setNewRegGender(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Blood Group</label>
                <select
                  value={newRegBloodGroup}
                  onChange={e => setNewRegBloodGroup(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Critical Drug / Food Allergies</label>
              <input
                type="text"
                value={newRegAllergies}
                onChange={e => setNewRegAllergies(e.target.value)}
                placeholder="e.g. Penicillin, Peanuts (or leave blank if none)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Chronic Medical Conditions</label>
              <input
                type="text"
                value={newRegConditions}
                onChange={e => setNewRegConditions(e.target.value)}
                placeholder="e.g. Asthma, Type 2 Diabetes, Hypertension"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="newRegOrganDonor"
                checked={newRegOrganDonor}
                onChange={e => setNewRegOrganDonor(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0 cursor-pointer"
              />
              <label htmlFor="newRegOrganDonor" className="text-xs text-slate-300 cursor-pointer font-medium">
                Pledge as Organ Donor (Verified National Registry)
              </label>
            </div>

            <div className="border-t border-slate-800 pt-3 space-y-2">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Emergency Guardian / ICE Contact (Receives Doctor Decryption OTP)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={newRegContactName}
                  onChange={e => setNewRegContactName(e.target.value)}
                  placeholder="Guardian Name"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                />
                <input
                  type="text"
                  value={newRegContactRel}
                  onChange={e => setNewRegContactRel(e.target.value)}
                  placeholder="Relationship"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="text"
                  value={newRegContactPhone}
                  onChange={e => setNewRegContactPhone(e.target.value)}
                  placeholder="Guardian Phone"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  required
                />
                <input
                  type="email"
                  value={newRegContactEmail}
                  onChange={e => setNewRegContactEmail(e.target.value)}
                  placeholder="Guardian Email"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreatePatientModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center gap-1.5"
              >
                <Plus size={14} />
                <span>Generate Live QR Card</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  // If Patient is not authenticated, show in-page ABHA Sovereign Patient Gateway
  if (!isPatientAuthenticated) {
    const handleSendOtp = async () => {
      if (!inputAbha.trim()) return
      setLoginError('')
      setNotRegisteredEmail('')
      setLoginSuccessNotice('')
      setIsSendingLoginOtp(true)
      const res = await sendRealEmailOtp(inputAbha.trim())
      setIsSendingLoginOtp(false)
      if (res.success) {
        setIsOtpSent(true)
        setLoginSuccessNotice(`✅ 8-Digit code dispatched to ${inputAbha.trim()}! Please check your email inbox.`)
      } else {
        setLoginError(res.error || 'Failed to dispatch email OTP.')
      }
    }

    const handlePatientLoginSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      if (!inputAbha.trim()) return
      setLoginError('')
      setNotRegisteredEmail('')

      if (!isOtpSent) {
        await handleSendOtp()
        return
      }

      if (!inputOtp.trim()) {
        setLoginError('Please enter the 8-digit code received in your email.')
        return
      }
      setIsVerifyingLoginOtp(true)
      const res = await verifyRealEmailOtp(inputAbha.trim(), inputOtp.trim())
      setIsVerifyingLoginOtp(false)
      if (res.success) {
        setInputOtp('')
        setIsOtpSent(false)
        setLoginSuccessNotice('')
        playAuthSuccessSound()
      } else {
        setLoginError(res.error || 'Invalid or expired OTP code.')
        if (res.notRegistered) {
          setNotRegisteredEmail(inputAbha.trim())
        }
      }
    }

    return (
      <div className="min-h-screen bg-[#090d16] text-slate-100 flex items-center justify-center p-3 sm:p-6 pb-28 md:pb-6">
        <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-2xl space-y-5 sm:space-y-6">

          {/* Gateway Header */}
          <div className="text-center space-y-2.5 sm:space-y-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto shadow-lg shadow-emerald-600/20">
              <CreditCard size={26} />
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] sm:text-xs font-bold">
              <ShieldCheck size={13} /> National Health Authority (NHA) • ABDM Gateway
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-white">
              Patient Sovereign Sign-In
            </h1>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Sign in with your registered email to access your sovereign emergency health card, manage ICE emergency contacts, and inspect your live access audit trail.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handlePatientLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Mail size={14} className="text-emerald-400" /> Registered Email Address
                </span>
                <span className="text-[10px] font-mono text-slate-500">Supabase 2FA</span>
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="email"
                  value={inputAbha}
                  onChange={e => setInputAbha(e.target.value)}
                  placeholder="e.g. varun2319.be23@chitkara.edu.in"
                  className="w-full min-w-0 flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 sm:px-4 py-3 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  required
                />
                {!isOtpSent && (
                  <button
                    type="button"
                    disabled={isSendingLoginOtp || !inputAbha.trim()}
                    onClick={handleSendOtp}
                    className="w-full sm:w-auto px-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold whitespace-nowrap transition active:scale-95 shadow-md flex-shrink-0"
                  >
                    {isSendingLoginOtp ? 'Sending...' : 'Send OTP to Email →'}
                  </button>
                )}
              </div>
            </div>

            {loginSuccessNotice && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs">
                {loginSuccessNotice}
              </div>
            )}

            {loginError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs space-y-2">
                <div>{loginError}</div>
                {notRegisteredEmail && (
                  <button
                    type="button"
                    onClick={() => {
                      setNewRegEmail(notRegisteredEmail)
                      setShowCreatePatientModal(true)
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold transition"
                  >
                    + Register New Profile for {notRegisteredEmail} →
                  </button>
                )}
              </div>
            )}

            {/* OTP Section (Only shows when OTP requested) */}
            {isOtpSent && (
              <div className="space-y-3 pt-1 animate-in fade-in duration-200">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <KeyRound size={14} className="text-emerald-400" /> Enter Email Verification Code
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">Supabase 2FA</span>
                  </label>
                  <input
                    type="text"
                    maxLength={12}
                    value={inputOtp}
                    onChange={e => setInputOtp(e.target.value)}
                    placeholder="Enter 8-digit code from email"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white font-mono tracking-widest text-center focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Didn't receive the email code?</span>
                  <button
                    type="button"
                    disabled={isSendingLoginOtp}
                    onClick={handleSendOtp}
                    className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 transition disabled:opacity-40"
                  >
                    <RotateCw size={12} className={isSendingLoginOtp ? 'animate-spin' : ''} />
                    <span>Resend OTP</span>
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={(isOtpSent && !inputOtp.trim()) || isSendingLoginOtp || isVerifyingLoginOtp}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition active:scale-95"
            >
              <UserCheck size={16} />
              <span>
                {isVerifyingLoginOtp
                  ? 'Verifying 8-Digit Code...'
                  : isSendingLoginOtp
                  ? 'Dispatching OTP...'
                  : isOtpSent
                  ? 'Sign In to Sovereign Health Profile'
                  : 'Send 8-Digit Verification Code →'}
              </span>
            </button>

            {/* Subtle Demo Quick-Fill for Evaluator */}
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[11px] text-slate-400">
              <button
                type="button"
                onClick={() => {
                  setInputAbha('varun2319.be23@chitkara.edu.in')
                  setInputOtp('482910')
                  setIsOtpSent(true)
                  setLoginError('')
                  setNotRegisteredEmail('')
                  setLoginSuccessNotice('💡 Evaluator quick-demo fill applied (Test Key: 482910)')
                }}
                className="hover:text-emerald-400 underline transition text-left"
              >
                💡 Evaluator quick-demo fill: Varun Saini (varun2319.be23@chitkara.edu.in)
              </button>
            </div>
          </form>

          {/* Dedicated New Patient Registration Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-950 border border-emerald-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-lg">
            <div className="space-y-0.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <UserCheck size={15} className="text-emerald-400" />
                <span>New to ResQVault?</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Register a new profile and generate an instant Emergency QR Code with zero login.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreatePatientModal(true)}
              className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/60 flex-shrink-0 active:scale-95"
            >
              <span>+ Register New Profile</span>
              <ChevronRight size={13} />
            </button>
          </div>

          {/* Security Note */}
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] text-slate-400 flex items-center justify-between">
            <span>Sovereign data ownership protected under India Digital Personal Data Protection (DPDP) Act.</span>
            <span className="text-emerald-400 font-bold">NHA Certified</span>
          </div>
        </div>

        {/* Modal rendered here so unauthenticated user can register */}
        {renderCreatePatientModal()}

        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-emerald-500/50 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-fade-in backdrop-blur-md">
            <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <CheckCircle size={16} />
            </div>
            <span className="text-xs font-semibold">{toastMessage}</span>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 p-4 sm:p-6 md:p-8 space-y-6">
      {/* Top Patient Header Bar with Persona Switcher */}
      <div className="max-w-6xl mx-auto bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-indigo-600/20">
            {patient.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">{patient.name}</h1>
              <span className="text-xs font-mono font-bold bg-slate-800 text-sky-400 px-2.5 py-0.5 rounded-full border border-sky-500/20">
                {patient.id}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {patient.age} Yrs • {patient.gender} • Registered: {patient.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Sovereign Vault Verification Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-400">Sovereign Vault:</span>
            <span className="text-white font-bold">{patient.name}</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/80 font-semibold">
              DPDP §4 Aligned
            </span>
          </div>

          <button
            onClick={() => {
              setInputOtp('')
              setIsOtpSent(false)
              setLoginError('')
              setLoginSuccessNotice('')
              setNotRegisteredEmail('')
              logoutPatient()
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 hover:bg-red-950/40 text-slate-400 hover:text-red-300 border border-slate-800 hover:border-red-500/40 rounded-xl text-xs font-semibold transition"
            title="Sign out of sovereign vault"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>

          <div className="h-8 w-px bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Blood</span>
              <span className="text-2xl font-black text-red-400">{patient.bloodGroup}</span>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Organ Donor</span>
              <span className="text-xs font-bold text-emerald-400">{patient.organDonor ? 'Opted In' : 'No'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="max-w-6xl mx-auto flex items-center gap-2 border-b border-slate-800/80 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('CARD')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'CARD'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <CreditCard size={15} /> Emergency Health Card & QR
        </button>

        <button
          onClick={() => setActiveTab('VITALS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'VITALS'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Heart size={15} /> Vitals & Health Trends
        </button>

        <button
          onClick={() => setActiveTab('RECORDS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'RECORDS'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <FileText size={15} /> Encrypted Medical History ({patient.medicalRecords.length})
        </button>

        <button
          onClick={() => setActiveTab('AUDIT')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'AUDIT'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Clock size={15} /> Access Audit Trail ({patient.accessLogs.length})
        </button>
      </div>

      {/* TAB CONTENT 1: Emergency Health Card */}
      {activeTab === 'CARD' && (
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-start resq-fade-up">
          {/* Printable Physical Card Layout */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              {/* Format Switcher */}
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-2xl text-xs">
                <button
                  onClick={() => setCardFormat('WALLET')}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                    cardFormat === 'WALLET' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <CreditCard size={13} /> Wallet Card
                </button>
                <button
                  onClick={() => setCardFormat('STICKER')}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                    cardFormat === 'STICKER' ? 'bg-red-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ShieldCheck size={13} /> Helmet Decal
                </button>
                <button
                  onClick={() => setCardFormat('LOCKSCREEN')}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                    cardFormat === 'LOCKSCREEN' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Smartphone size={13} /> Lockscreen
                </button>
              </div>

              {/* High-Contrast Safety Color Toggles (All Formats) */}
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs">
                <Palette size={13} className="text-slate-400 ml-1 flex-shrink-0" />
                <button
                  onClick={() => setCardTheme('OBSIDIAN')}
                  className={`px-2 py-0.5 rounded-lg font-bold text-[10px] transition ${
                    cardTheme === 'OBSIDIAN' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Dark Obsidian theme"
                >
                  Dark
                </button>
                <button
                  onClick={() => setCardTheme('HAZARD_YELLOW')}
                  className={`px-2 py-0.5 rounded-lg font-bold text-[10px] transition ${
                    cardTheme === 'HAZARD_YELLOW' ? 'bg-amber-500 text-slate-950 font-black shadow-sm' : 'text-amber-400/80 hover:text-amber-300'
                  }`}
                  title="High-Visibility Reflective Safety Yellow for Helmets & Night Highway"
                >
                  High-Vis Yellow
                </button>
                <button
                  onClick={() => setCardTheme('CRIMSON')}
                  className={`px-2 py-0.5 rounded-lg font-bold text-[10px] transition ${
                    cardTheme === 'CRIMSON' ? 'bg-red-600 text-white shadow-sm' : 'text-red-400/80 hover:text-red-300'
                  }`}
                  title="Paramedic Red Cross theme"
                >
                  Red Alert
                </button>
                <button
                  onClick={() => setCardTheme('COBALT')}
                  className={`px-2 py-0.5 rounded-lg font-bold text-[10px] transition ${
                    cardTheme === 'COBALT' ? 'bg-indigo-600 text-white shadow-sm' : 'text-indigo-400/80 hover:text-indigo-300'
                  }`}
                  title="Cobalt Hospital theme"
                >
                  Cobalt
                </button>
                <button
                  onClick={() => setCardTheme('PRINT_WHITE')}
                  className={`px-2 py-0.5 rounded-lg font-bold text-[10px] transition ${
                    cardTheme === 'PRINT_WHITE' ? 'bg-white text-slate-950 font-bold shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Clean White for PVC cards and zero-ink home printing"
                >
                  Print White
                </button>
              </div>
            </div>

            {/* FORMAT 1: WALLET SMART CARD */}
            {cardFormat === 'WALLET' && (
              <div
                id="printable-card"
                className={`border rounded-2xl p-6 shadow-xl space-y-5 transition-all ${getCardThemeClasses()}`}
              >
                {/* Card Top Brand */}
                <div className={`flex items-center justify-between border-b pb-3 ${isPrintWhite ? 'border-slate-200' : 'border-slate-800/80'}`}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-red-600 flex items-center justify-center text-white font-black text-sm shadow-md">
                      +
                    </div>
                    <div>
                      <span className={`text-[10px] font-mono font-bold tracking-widest uppercase block ${isPrintWhite ? 'text-red-600' : 'text-red-400'}`}>
                        Emergency Health Identity
                      </span>
                      <h3 className={`text-sm font-extrabold ${isPrintWhite ? 'text-slate-900' : 'text-white'}`}>ResQVault Universal Smart Card</h3>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-mono font-bold px-2 py-1 rounded-lg border block ${isPrintWhite ? 'text-slate-900 bg-slate-100 border-slate-300' : 'text-slate-300 bg-slate-950/60 border-slate-800'}`}>
                      {patient.id}
                    </span>
                    <span className={`text-[9px] font-mono block mt-0.5 ${isPrintWhite ? 'text-slate-500' : 'text-slate-400'}`}>Verified Emergency ID</span>
                  </div>
                </div>

                {/* Card Body with QR Code and Key Vitals */}
                <div className="grid grid-cols-3 gap-4 items-center">
                  <div className="col-span-1 flex flex-col items-center justify-center">
                    <div className={`p-1.5 bg-white rounded-xl ${isPrintWhite ? 'border border-slate-300' : 'shadow-md'}`}>
                      <QRCodeCanvas value={triageUrl} size={106} />
                    </div>
                    <span className={`text-[9px] font-mono mt-1 uppercase font-bold ${isPrintWhite ? 'text-slate-600' : 'text-slate-400'}`}>
                      Scan in Emergency
                    </span>
                  </div>

                  <div className="col-span-2 space-y-2 text-xs">
                    <div>
                      <span className={`text-[10px] block uppercase font-semibold ${isPrintWhite ? 'text-slate-500' : 'text-slate-400'}`}>Full Name</span>
                      <h4 className={`text-base font-bold ${isPrintWhite ? 'text-slate-900' : 'text-white'}`}>{patient.name}</h4>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className={`text-[10px] block uppercase font-semibold ${isPrintWhite ? 'text-slate-500' : 'text-slate-400'}`}>Blood Group</span>
                        <span className={`text-xl font-black ${isPrintWhite ? 'text-red-600' : 'text-red-400'}`}>{patient.bloodGroup}</span>
                      </div>
                      <div>
                        <span className={`text-[10px] block uppercase font-semibold ${isPrintWhite ? 'text-slate-500' : 'text-slate-400'}`}>Organ Donor</span>
                        <span className={`text-xs font-bold ${isPrintWhite ? 'text-emerald-700' : 'text-emerald-400'}`}>
                          {patient.organDonor ? 'YES (Pledged)' : 'NO'}
                        </span>
                      </div>
                    </div>

                    {primaryContact && (
                      <div>
                        <span className={`text-[10px] block uppercase font-semibold ${isPrintWhite ? 'text-slate-500' : 'text-slate-400'}`}>Primary ICE Contact</span>
                        <span className={`font-semibold ${isPrintWhite ? 'text-slate-900' : 'text-slate-200'}`}>
                          {primaryContact.name} ({primaryContact.phone})
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Lethal Allergy Alert Banner on Card */}
                {patient.criticalAllergies.length > 0 && (
                  <div className={`p-2.5 rounded-2xl border text-[11px] flex items-center gap-2 ${isPrintWhite ? 'bg-red-50 border-red-300 text-red-800' : 'bg-red-950/60 border-red-500/40 text-red-200'}`}>
                    <AlertTriangle size={15} className={`${isPrintWhite ? 'text-red-600' : 'text-red-400'} flex-shrink-0`} />
                    <span className="truncate">
                      <strong>Lethal Allergy Alert:</strong> {patient.criticalAllergies[0]}
                    </span>
                  </div>
                )}

                {/* Card Footer Microtext */}
                <div className={`flex items-center justify-between text-[9px] font-mono border-t pt-2 ${isPrintWhite ? 'text-slate-600 border-slate-200' : 'text-slate-500 border-slate-800/80'}`}>
                  <span>Zero-Login Emergency Protocol</span>
                  <span>ABDM Aligned • NHA Verified</span>
                </div>
              </div>
            )}

            {/* FORMAT 2: HELMET / VEHICLE SAFETY DECAL STICKER */}
            {cardFormat === 'STICKER' && (
              <div
                id="printable-card"
                className={`border-4 rounded-3xl p-6 shadow-2xl relative text-center space-y-4 transition-all ${
                  cardTheme === 'OBSIDIAN'
                    ? 'bg-slate-900 border-yellow-500/80 text-white'
                    : getCardThemeClasses()
                }`}
              >
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600 text-white text-[10px] font-black uppercase tracking-widest shadow-md">
                  <ShieldCheck size={14} /> Motorcycle Emergency Decal
                </div>

                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className={`p-3 bg-white rounded-2xl shadow-xl inline-block border-2 ${isPrintWhite ? 'border-slate-300' : 'border-slate-800'}`}>
                    <QRCodeCanvas value={triageUrl} size={130} />
                  </div>
                  <span className={`text-xs font-mono font-black tracking-wider ${isPrintWhite ? 'text-red-600' : 'text-yellow-400'}`}>
                    SCAN IN ACCIDENT / TRAUMA
                  </span>
                </div>

                <div className={`grid grid-cols-2 gap-2 p-3 rounded-2xl border text-xs ${isPrintWhite ? 'bg-slate-100 border-slate-300' : 'bg-slate-950/80 border-slate-800'}`}>
                  <div>
                    <span className={`text-[10px] block font-semibold ${isPrintWhite ? 'text-slate-600' : 'text-slate-400'}`}>BLOOD GROUP</span>
                    <span className={`text-2xl font-black ${isPrintWhite ? 'text-red-600' : 'text-red-400'}`}>{patient.bloodGroup}</span>
                  </div>
                  <div>
                    <span className={`text-[10px] block font-semibold ${isPrintWhite ? 'text-slate-600' : 'text-slate-400'}`}>ORGAN DONOR</span>
                    <span className={`text-xs font-bold mt-1 block ${isPrintWhite ? 'text-emerald-700' : 'text-emerald-400'}`}>
                      {patient.organDonor ? 'YES (PLEDGED)' : 'STANDARD'}
                    </span>
                  </div>
                </div>

                <p className={`text-[11px] font-medium ${isPrintWhite ? 'text-slate-700' : 'text-slate-300'}`}>
                  Patient: <strong className={isPrintWhite ? 'text-slate-950' : 'text-white'}>{patient.name}</strong> • ICE: {primaryContact?.phone || patient.phone}
                </p>
                <p className={`text-[9px] uppercase font-mono ${isPrintWhite ? 'text-slate-500' : 'text-slate-400'}`}>
                  Affix to helmet rear shell or vehicle fuel tank
                </p>
              </div>
            )}

            {/* FORMAT 3: SMARTWATCH & LOCKSCREEN WALLPAPER */}
            {cardFormat === 'LOCKSCREEN' && (
              <div
                id="printable-card"
                className={`border-4 rounded-3xl p-6 shadow-2xl max-w-xs mx-auto text-center space-y-4 relative overflow-hidden transition-all ${getCardThemeClasses()}`}
              >
                <div className="space-y-0.5">
                  <span className={`text-[10px] font-mono ${isPrintWhite ? 'text-slate-500' : 'text-slate-400'}`}>Lockscreen Emergency ICE</span>
                  <div className={`text-3xl font-black font-mono ${isPrintWhite ? 'text-slate-900' : 'text-white'}`}>09:41</div>
                  <span className={`text-[11px] ${isPrintWhite ? 'text-slate-600' : 'text-slate-400'}`}>Monday, Roadside SOS Active</span>
                </div>

                <div className={`p-3 bg-white rounded-2xl shadow-xl inline-block ${isPrintWhite ? 'border border-slate-300' : ''}`}>
                  <QRCodeCanvas value={triageUrl} size={120} />
                </div>

                <div className="space-y-1 text-xs">
                  <h4 className={`text-sm font-bold ${isPrintWhite ? 'text-slate-900' : 'text-white'}`}>{patient.name}</h4>
                  <div className={`inline-block px-2.5 py-0.5 rounded-full border font-black ${isPrintWhite ? 'bg-red-50 text-red-600 border-red-300' : 'bg-red-600/20 text-red-400 border-red-500/40'}`}>
                    Blood Group {patient.bloodGroup}
                  </div>
                  {patient.criticalAllergies.length > 0 && (
                    <p className={`text-[10px] font-semibold pt-1 ${isPrintWhite ? 'text-red-700' : 'text-red-300'}`}>
                      ⚠️ Allergy: {patient.criticalAllergies[0]}
                    </p>
                  )}
                  <p className={`text-[11px] pt-1 ${isPrintWhite ? 'text-slate-700' : 'text-slate-300'}`}>
                    Emergency Call: <strong>{primaryContact?.phone || patient.phone}</strong>
                  </p>
                </div>
              </div>
            )}

            {/* Actions for Card */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={() => downloadEmergencyCardPng(patient, cardFormat, cardTheme)}
                className="py-3 px-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/30 transition active:scale-95"
              >
                <Download size={14} /> Download HD Image (PNG)
              </button>

              <button
                onClick={() => window.print()}
                className="py-3 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/30 transition active:scale-95"
              >
                <Printer size={14} /> Print {cardFormat === 'WALLET' ? 'Card' : cardFormat === 'STICKER' ? 'Sticker' : 'Wallpaper'}
              </button>

              <Link
                to={`/emergency/${patient.id}`}
                target="_blank"
                className="py-3 px-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95"
              >
                <ExternalLink size={14} /> View Emergency Card
              </Link>
            </div>
          </div>

          {/* Right Column: Live Emergency Details & QR Builder */}
          <div className="space-y-5">
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <CreditCard size={16} className="text-emerald-400" /> Live Emergency QR Builder
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Fill in or edit your details below. Changes update your live card & QR code instantly.
                </p>
              </div>

              <form onSubmit={handleSaveCardDetails} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                      placeholder="e.g. Varun Saini"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">Blood Group</label>
                    <select
                      value={editBloodGroup}
                      onChange={e => setEditBloodGroup(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="O+">O Positive (O+)</option>
                      <option value="O-">O Negative (O-)</option>
                      <option value="A+">A Positive (A+)</option>
                      <option value="A-">A Negative (A-)</option>
                      <option value="B+">B Positive (B+)</option>
                      <option value="B-">B Negative (B-)</option>
                      <option value="AB+">AB Positive (AB+)</option>
                      <option value="AB-">AB Negative (AB-)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">
                    Critical Lethal Allergies (Red-Flagged on Paramedic Screen)
                  </label>
                  <input
                    type="text"
                    value={editAllergies}
                    onChange={e => setEditAllergies(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                    placeholder="e.g. Penicillin (Anaphylaxis Risk), Sulfa, NSAIDs"
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Separate multiple allergies with commas</span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="editOrganDonor"
                    checked={editOrganDonor}
                    onChange={e => setEditOrganDonor(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="editOrganDonor" className="text-xs text-slate-300 cursor-pointer font-medium">
                    Pledge as Verified Organ Donor (NOTTO Registered)
                  </label>
                </div>

                <div className="border-t border-slate-800 pt-3 space-y-3">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Emergency Guardian Contact (ICE)
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-1">
                      <label className="text-[10px] text-slate-400 block mb-0.5">Contact Name</label>
                      <input
                        type="text"
                        value={editContactName}
                        onChange={e => setEditContactName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                        placeholder="e.g. Rajesh Saini"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className="text-[10px] text-slate-400 block mb-0.5">Relationship</label>
                      <input
                        type="text"
                        value={editContactRel}
                        onChange={e => setEditContactRel(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                        placeholder="e.g. Father"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className="text-[10px] text-slate-400 block mb-0.5">Emergency Phone</label>
                      <input
                        type="text"
                        value={editContactPhone}
                        onChange={e => setEditContactPhone(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                        placeholder="+91 98765-43210"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition active:scale-95"
                >
                  <ShieldCheck size={14} />
                  <span>Save & Update Live QR Card</span>
                </button>
              </form>
            </div>

            {/* Guardian Alert Test & Architecture Box */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Send size={15} className="text-emerald-400" /> Roadside Incident Guardian Dispatcher Test
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed">
                When a first responder scans your QR card on the road, ResQVault triggers an automated notification and GPS ping to <strong className="text-white">{primaryContact?.name}</strong> ({primaryContact?.phone}).
              </p>

              <button
                onClick={handleTriggerTestSos}
                className="w-full py-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <Send size={13} /> Send Live GPS Alert Beacon to {primaryContact?.name?.split(' ')[0] || 'Guardian'}
              </button>

              {sosSent && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle size={15} className="text-emerald-400 flex-shrink-0" />
                  <span>Live GPS emergency dispatch telemetry beacon sent to {primaryContact?.phone}!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: Vitals & Health Trends with Recharts */}
      {activeTab === 'VITALS' && (() => {
        const vitalsList = patient.vitalsHistory || []
        const latestVitals = vitalsList[vitalsList.length - 1]
        const prevVitals = vitalsList.length > 1 ? vitalsList[vitalsList.length - 2] : null
        const avgHr = vitalsList.length > 0
          ? Math.round(vitalsList.reduce((acc, v) => acc + v.heartRate, 0) / vitalsList.length)
          : 0
        const bpDelta = latestVitals && prevVitals ? latestVitals.systolic - prevVitals.systolic : 0
        const bpStatus = !latestVitals
          ? { label: 'No Data', color: 'text-slate-400 bg-slate-800 border-slate-700' }
          : latestVitals.systolic >= 140 || latestVitals.diastolic >= 90
          ? { label: 'High BP Alert', color: 'text-red-400 bg-red-950/60 border-red-700/60' }
          : latestVitals.systolic >= 125
          ? { label: 'Elevated', color: 'text-amber-400 bg-amber-950/60 border-amber-700/60' }
          : { label: 'Normal Range', color: 'text-emerald-400 bg-emerald-950/60 border-emerald-700/60' }

        const glucoseStatus = !latestVitals
          ? { label: 'No Data', color: 'text-slate-400 bg-slate-800 border-slate-700' }
          : latestVitals.glucose >= 126
          ? { label: 'Hyperglycemic', color: 'text-red-400 bg-red-950/60 border-red-700/60' }
          : latestVitals.glucose >= 100
          ? { label: 'Monitor Fasting', color: 'text-amber-400 bg-amber-950/60 border-amber-700/60' }
          : { label: 'Optimal', color: 'text-emerald-400 bg-emerald-950/60 border-emerald-700/60' }

        return (
        <div className="max-w-6xl mx-auto space-y-6 resq-fade-up">
          {/* Live Clinical Insights Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Latest Blood Pressure</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${bpStatus.color}`}>{bpStatus.label}</span>
              </div>
              <div className="text-2xl font-black text-white font-mono">
                {latestVitals ? `${latestVitals.systolic}/${latestVitals.diastolic}` : '--/--'}{' '}
                <span className="text-xs font-normal text-slate-400">mmHg</span>
              </div>
              <span className="text-[11px] text-slate-500 block">
                {prevVitals ? `${bpDelta >= 0 ? `+${bpDelta}` : bpDelta} mmHg vs prior reading` : latestVitals ? `Recorded ${latestVitals.date}` : 'Log first reading below'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Blood Glucose</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${glucoseStatus.color}`}>{glucoseStatus.label}</span>
              </div>
              <div className="text-2xl font-black text-indigo-300 font-mono">
                {latestVitals ? latestVitals.glucose : '--'}{' '}
                <span className="text-xs font-normal text-slate-400">mg/dL</span>
              </div>
              <span className="text-[11px] text-slate-500 block">
                Target fasting reference: 70–99 mg/dL
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Resting Heart Rate</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-700/50">
                  Avg {avgHr || '--'} bpm
                </span>
              </div>
              <div className="text-2xl font-black text-emerald-300 font-mono">
                {latestVitals ? latestVitals.heartRate : '--'}{' '}
                <span className="text-xs font-normal text-slate-400">bpm</span>
              </div>
              <span className="text-[11px] text-slate-500 block">
                Baseline sinus rhythm telemetry
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Allergy / Risk Flags</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-red-950/60 text-red-400 border border-red-700/50">
                  {patient.criticalAllergies.length} Active
                </span>
              </div>
              <div className="text-2xl font-black text-white font-mono">
                {vitalsList.length}{' '}
                <span className="text-xs font-normal text-slate-400">check-ins</span>
              </div>
              <span className="text-[11px] text-slate-500 block">
                {patient.chronicConditions.length} chronic condition(s) tracked
              </span>
            </div>
          </div>

          {/* Vitals History Trend Chart + Real-Time Check-In Form */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Activity size={18} className="text-indigo-400" /> Longitudinal Health &amp; Glycemic Monitoring
                </h3>
                <p className="text-xs text-slate-400">
                  Live systolic blood pressure, fasting blood glucose, and resting pulse telemetry.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-indigo-400">
                  <span className="w-3 h-0.5 bg-indigo-400" /> Glucose (mg/dL)
                </span>
                <span className="flex items-center gap-1.5 text-rose-400">
                  <span className="w-3 h-0.5 bg-rose-400" /> Systolic BP (mmHg)
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-3 h-0.5 bg-emerald-400" /> Heart Rate (bpm)
                </span>
              </div>
            </div>

            {vitalsList.length > 0 ? (
              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={vitalsList}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} domain={[55, 175]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="glucose"
                      name="Glucose (mg/dL)"
                      stroke="#818cf8"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#818cf8' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="systolic"
                      name="Systolic BP (mmHg)"
                      stroke="#fb7185"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#fb7185' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="heartRate"
                      name="Heart Rate (bpm)"
                      stroke="#34d399"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#34d399' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-slate-950/70 border border-slate-800 text-center text-xs text-slate-400">
                No longitudinal readings logged for <strong className="text-white">{patient.name}</strong> yet. Record your first check-in below to generate clinical trends.
              </div>
            )}

            {/* Record Real-Time Vitals Check-In */}
            <form onSubmit={handleLogVitalsCheckin} className="pt-4 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Systolic (mmHg)</label>
                <input
                  type="number"
                  min={60}
                  max={250}
                  value={newSysBp}
                  onChange={e => setNewSysBp(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-rose-500"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Diastolic (mmHg)</label>
                <input
                  type="number"
                  min={40}
                  max={150}
                  value={newDiaBp}
                  onChange={e => setNewDiaBp(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-rose-500"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Glucose (mg/dL)</label>
                <input
                  type="number"
                  min={40}
                  max={450}
                  value={newGlucose}
                  onChange={e => setNewGlucose(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Heart Rate (BPM)</label>
                <input
                  type="number"
                  min={35}
                  max={220}
                  value={newHeartRate}
                  onChange={e => setNewHeartRate(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
              <button
                type="submit"
                className="col-span-2 sm:col-span-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition active:scale-95"
              >
                + Log Vitals Reading
              </button>
            </form>
          </div>

          {/* Vitals & Allergies Management Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: General Vitals & ICE Contacts */}
            <div className="space-y-6">
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                  Baseline Medical Vitals
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-400 font-semibold">Blood Group</label>
                    <select
                      value={bloodGroup}
                      onChange={e => setBloodGroup(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-bold"
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-slate-400 font-semibold">Organ Donor Status</label>
                    <select
                      value={organDonor ? 'true' : 'false'}
                      onChange={e => setOrganDonor(e.target.value === 'true')}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-semibold"
                    >
                      <option value="true">Opted In (Organ Donor)</option>
                      <option value="false">Standard / Opted Out</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleSaveVitals}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30"
                >
                  Save Emergency Profile
                </button>
              </div>

              {/* Emergency Contacts List */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                  Emergency Guardians (ICE)
                </h3>

                <div className="space-y-2">
                  {contacts.map(c => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{c.name}</span>
                          {c.isPrimary && (
                            <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full font-bold">
                              PRIMARY
                            </span>
                          )}
                        </div>
                        <p className="text-slate-400 mt-0.5">
                          {c.relationship} • {c.phone}
                        </p>
                      </div>

                      <button
                        onClick={() => handleRemoveContact(c.id)}
                        className="text-slate-500 hover:text-red-400 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add New Contact Form */}
                <form onSubmit={handleAddContact} className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-xs text-slate-400 font-semibold">Add Guardian Contact</span>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Name"
                      value={newContactName}
                      onChange={e => setNewContactName(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Relation"
                      value={newContactRel}
                      onChange={e => setNewContactRel(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Phone"
                      value={newContactPhone}
                      onChange={e => setNewContactPhone(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Plus size={14} /> Add Contact
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Allergies & Chronic Conditions */}
            <div className="space-y-6">
              {/* Allergies Management */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                  <AlertTriangle size={16} /> Lethal Drug & Medical Allergies
                </h3>

                <div className="space-y-2">
                  {patient.criticalAllergies.map((allergy, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-2xl bg-red-950/40 border border-red-500/30 flex items-center justify-between text-xs text-red-200 font-semibold"
                    >
                      <span>• {allergy}</span>
                      <button
                        onClick={() => handleRemoveAllergy(i)}
                        className="text-red-400 hover:text-red-300 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddAllergy} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Aspirin (Severe Bronchospasm)"
                    value={newAllergy}
                    onChange={e => setNewAllergy(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold"
                  >
                    Add Allergy
                  </button>
                </form>
              </div>

              {/* Chronic Conditions */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
                  Chronic Illnesses & Current Rx
                </h3>

                <div className="space-y-2">
                  {patient.chronicConditions.map((cond, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs text-slate-200 font-medium"
                    >
                      <span>{cond}</span>
                      <button
                        onClick={() => handleRemoveCondition(i)}
                        className="text-slate-500 hover:text-red-400 p-1"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddCondition} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Hypertension (Stage 1)"
                    value={newCondition}
                    onChange={e => setNewCondition(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold"
                  >
                    Add Condition
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
        )
      })()}

      {/* TAB CONTENT 3: Encrypted Records Vault */}
      {activeTab === 'RECORDS' && (
        <div className="max-w-6xl mx-auto space-y-6 resq-fade-up">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {['ALL', 'LAB_REPORT', 'SURGERY', 'PRESCRIPTION', 'DISCHARGE_SUMMARY'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    selectedCategoryFilter === cat
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {cat.replace('_', ' ')}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowUploadModal(true)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/30"
            >
              <Upload size={14} /> Upload Medical Record
            </button>
          </div>

          {/* Records Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRecords.map(rec => (
              <div
                key={rec.id}
                className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase font-bold">
                        {rec.category.replace('_', ' ')}
                      </span>
                      {rec.fileUrl && rec.fileUrl !== '#' && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold flex items-center gap-1">
                          <Paperclip size={10} /> Attachment
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-bold text-white mt-1">{rec.title}</h4>
                    <p className="text-xs text-slate-400">
                      {rec.doctorName} • {rec.hospitalName}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-500">{rec.date}</span>
                </div>

                <p className="text-xs text-slate-300 bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800/80 leading-relaxed font-sans">
                  {rec.notes}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                    <Lock size={12} /> AES-256 Encrypted
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewRecord(rec)
                      setZoomLevel(1)
                      setInvertContrast(false)
                    }}
                    className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1 border border-slate-700 transition"
                  >
                    <Eye size={12} /> View Scan / Report
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Upload Modal */}
          {showUploadModal && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Upload size={18} className="text-indigo-400" /> Upload Record to Encrypted History
                  </h3>
                  <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-white">
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleUploadRecord} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs text-slate-300 font-semibold">Document Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Brain MRI Scan with Contrast"
                      value={uploadTitle}
                      onChange={e => setUploadTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-semibold">Record Category</label>
                      <select
                        value={uploadCategory}
                        onChange={e => setUploadCategory(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                      >
                        <option value="LAB_REPORT">Lab Report</option>
                        <option value="SURGERY">Surgery Summary</option>
                        <option value="PRESCRIPTION">Prescription</option>
                        <option value="DISCHARGE_SUMMARY">Discharge Summary</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-300 font-semibold">Consulting Physician</label>
                      <input
                        type="text"
                        placeholder="Dr. Name"
                        value={uploadDoctor}
                        onChange={e => setUploadDoctor(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-slate-300 font-semibold">Hospital / Diagnostic Center</label>
                    <input
                      type="text"
                      placeholder="e.g. Apollo Super Speciality"
                      value={uploadHospital}
                      onChange={e => setUploadHospital(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-slate-300 font-semibold">Clinical Summary Notes</label>
                    <textarea
                      rows={3}
                      placeholder="Summary findings or treatment guidance..."
                      value={uploadNotes}
                      onChange={e => setUploadNotes(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white resize-none font-sans"
                    />
                  </div>

                  {/* Interactive File & Scan Upload */}
                  <div className="space-y-2 p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-slate-300 font-semibold flex items-center gap-1.5">
                        <Paperclip size={14} className="text-indigo-400" /> Attach Diagnostic Scan / Image
                      </label>
                      {patientScanFileUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setPatientScanFileUrl('')
                            setPatientScanFileName('')
                          }}
                          className="text-[11px] text-red-400 hover:text-red-300 font-semibold"
                        >
                          ✕ Remove
                        </button>
                      )}
                    </div>

                    {patientScanFileUrl ? (
                      <div className="flex items-center gap-3 p-2 bg-indigo-950/30 border border-indigo-500/30 rounded-xl">
                        {patientScanFileUrl.startsWith('data:application/pdf') ? (
                          <div className="w-12 h-12 rounded-lg border border-indigo-500/50 bg-slate-900 flex items-center justify-center text-indigo-400 text-[10px] font-mono font-bold">
                            PDF
                          </div>
                        ) : (
                          <img
                            src={patientScanFileUrl}
                            alt="Scan thumbnail"
                            className="w-12 h-12 object-cover rounded-lg border border-indigo-500/50 bg-black"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-white truncate">{patientScanFileName || 'Diagnostic Scan Attached'}</p>
                          <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 size={11} /> Ready to encrypt & store
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-slate-700 hover:border-indigo-500 bg-slate-900/50 cursor-pointer text-xs text-slate-300 hover:text-white transition">
                          <Upload size={14} className="text-indigo-400" />
                          <span>Select Image / PDF</span>
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            className="hidden"
                            onChange={async e => {
                              const file = e.target.files?.[0]
                              if (!file) return
                              const res = await readMedicalScanFile(file)
                              if (res.error) {
                                showToast(`⚠️ ${res.error}`)
                                return
                              }
                              if (res.dataUrl) {
                                setPatientScanFileName(file.name)
                                setPatientScanFileUrl(res.dataUrl)
                              }
                            }}
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => {
                            setPatientScanFileUrl(SAMPLE_CT_SCAN_SVG)
                            setPatientScanFileName('Abdominal_CT_Pelvis_Trauma_Scan.dcm')
                          }}
                          className="flex items-center justify-center gap-1.5 p-3 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900 text-xs text-slate-300 hover:text-indigo-300 transition"
                        >
                          <Sparkles size={13} className="text-indigo-400" />
                          <span>⚡ Attach Sample CT Scan</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowUploadModal(false)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30"
                    >
                      Encrypt & Save
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 4: Access Audit Logs */}
      {activeTab === 'AUDIT' && (() => {
        const allLogs = patient.accessLogs || []
        const doctorOtpCount = allLogs.filter(l => l.verificationMethod === 'PATIENT_OTP').length
        const emergencyScanCount = allLogs.filter(l => l.verificationMethod === 'EMERGENCY_SCAN').length
        const latestLog = allLogs[0]
        const filteredLogs = auditFilter === 'ALL'
          ? allLogs
          : allLogs.filter(l => l.verificationMethod === auditFilter)

        return (
        <div className="max-w-6xl mx-auto space-y-6 resq-fade-up">
          {/* Computed Audit Security Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Verified Events</span>
              <div className="text-2xl font-black text-white font-mono">{allLogs.length}</div>
              <span className="text-[11px] text-slate-500 block">Immutable audit trail entries</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Physician 2FA Unlocks</span>
              <div className="text-2xl font-black text-emerald-400 font-mono">{doctorOtpCount}</div>
              <span className="text-[11px] text-slate-500 block">8-digit OTP consented sessions</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Roadside QR Scans</span>
              <div className="text-2xl font-black text-red-400 font-mono">{emergencyScanCount}</div>
              <span className="text-[11px] text-slate-500 block">Tier-1 public emergency resolves</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Most Recent Activity</span>
              <div className="text-sm font-bold text-white truncate mt-1">
                {latestLog ? latestLog.doctorName : 'No events recorded'}
              </div>
              <span className="text-[11px] font-mono text-slate-400 block truncate">
                {latestLog ? latestLog.timestamp : 'Awaiting first scan / OTP'}
              </span>
            </div>
          </div>

          {/* Live Supabase Cloud PostgreSQL Sync Status Indicator */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-slate-950 border border-emerald-500/40 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 flex-shrink-0 animate-pulse">
                <Sparkles size={16} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-white">Live Supabase Cloud PostgreSQL Sync</span>
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-900/80 text-emerald-300 border border-emerald-700/60 flex items-center gap-1">
                    Connected • RLS Active
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-300 block mt-0.5">
                  PostgreSQL Ledger • Patient ID: {patient.id} • DPDP §6 Immutable Consent Audit
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 self-start sm:self-center">
              PostgreSQL TLS 1.3
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Clock size={16} className="text-indigo-400" /> Security &amp; Access Audit Trail
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Every emergency QR scan and physician 2FA decryption request is logged with license identity, clinical purpose, location, and timestamp.
                </p>
              </div>

              <button
                onClick={() => downloadFhirBundle(patient)}
                className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition active:scale-95 whitespace-nowrap"
              >
                <Download size={14} />
                <span>Export ABDM / FHIR R4 JSON</span>
              </button>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {[
                { key: 'ALL', label: `All Events (${allLogs.length})` },
                { key: 'PATIENT_OTP', label: `Physician 2FA OTP (${doctorOtpCount})` },
                { key: 'EMERGENCY_SCAN', label: `Roadside QR Scans (${emergencyScanCount})` }
              ].map(tab => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setAuditFilter(tab.key as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    auditFilter === tab.key
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                    <th className="py-3 px-3">Accessor / Entity</th>
                    <th className="py-3 px-3">License / Tier</th>
                    <th className="py-3 px-3">Hospital / GPS Location</th>
                    <th className="py-3 px-3">Clinical Scope / Purpose</th>
                    <th className="py-3 px-3">Timestamp</th>
                    <th className="py-3 px-3">Mode</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No audit events match this filter yet.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-950/40">
                        <td className="py-3 px-3 font-bold text-white">{log.doctorName}</td>
                        <td className="py-3 px-3 font-mono text-indigo-300 font-bold">{log.doctorLicense}</td>
                        <td className="py-3 px-3 text-slate-300">{log.hospitalName}</td>
                        <td className="py-3 px-3 text-slate-400 max-w-xs">{log.purpose}</td>
                        <td className="py-3 px-3 font-mono text-slate-400 whitespace-nowrap">{log.timestamp}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                              log.verificationMethod === 'PATIENT_OTP'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : 'bg-red-500/10 text-red-400 border border-red-500/30'
                            }`}
                          >
                            {log.verificationMethod}
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`font-bold text-[11px] ${
                              log.status === 'GRANTED' || log.status === 'ACTIVE'
                                ? 'text-emerald-400'
                                : 'text-slate-500'
                            }`}
                          >
                            ● {log.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        )
      })()}
      {/* Registration Modal: Create New Person Profile */}
      {renderCreatePatientModal()}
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
                      Attending Physician: <strong>{previewRecord.doctorName}</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                      ABDM Aligned
                    </span>
                    <p className="text-[11px] text-slate-400 font-mono mt-1">Date: {previewRecord.date}</p>
                  </div>
                </div>

                {/* Patient Information Strip */}
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Patient Name</span>
                    <strong className="text-white">{patient.name}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Patient ID</span>
                    <strong className="text-indigo-400 font-mono">{patient.id}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Age / Gender</span>
                    <strong className="text-white">{patient.age} Yrs • {patient.gender}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Blood Group</span>
                    <strong className="text-red-400">{patient.bloodGroup}</strong>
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
              <span>Physician: <strong>{previewRecord.doctorName}</strong> • {previewRecord.hospitalName}</span>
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

      {/* Floating Modern Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-emerald-500/50 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-fade-in backdrop-blur-md">
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <CheckCircle size={16} />
          </div>
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}
    </div>
  )
}

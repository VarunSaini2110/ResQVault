import { createContext, useContext, useState, useEffect } from 'react'
import type { PatientProfile, DoctorProfile, MedicalRecord, AccessLog } from '../types'
import { ALL_PATIENTS, MOCK_DOCTOR } from '../data/mockData'
import { registerPatientBackend, updatePatientBackend, logAccessEventBackend } from '../lib/api'

interface AppContextType {
  patient: PatientProfile
  allPatients: PatientProfile[]
  activePatientId: string
  switchPatient: (id: string) => void
  getPatientById: (id: string) => PatientProfile
  doctor: DoctorProfile
  updatePatientVitals: (vitals: Partial<PatientProfile>) => void
  addMedicalRecord: (record: Omit<MedicalRecord, 'id'>) => void
  addAccessLog: (log: Omit<AccessLog, 'id'>, targetPatientId?: string) => void
  currentRole: 'PATIENT' | 'PARAMEDIC' | 'DOCTOR'
  setCurrentRole: (role: 'PATIENT' | 'PARAMEDIC' | 'DOCTOR') => void

  // Offline / Dead Zone Highway Mode
  isOfflineMode: boolean
  toggleOfflineMode: () => void

  // Authentication Gateway
  isAuthModalOpen: boolean
  authModalTab: 'DOCTOR' | 'PATIENT'
  openAuthModal: (tab?: 'DOCTOR' | 'PATIENT') => void
  closeAuthModal: () => void
  isDoctorAuthenticated: boolean
  loginDoctor: (license: string, hospital: string) => void
  logoutDoctor: () => void
  isPatientAuthenticated: boolean
  loginPatient: (idOrAbha: string) => void
  logoutPatient: () => void
  createNewPatient: (profile: Omit<PatientProfile, 'id' | 'accessLogs' | 'medicalRecords'>) => PatientProfile
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [patients, setPatients] = useState<PatientProfile[]>(() => {
    const saved = localStorage.getItem('resqvault_patients_v2')
    return saved ? JSON.parse(saved) : ALL_PATIENTS
  })

  const [activePatientId, setActivePatientId] = useState<string>(() => {
    return localStorage.getItem('resqvault_active_id') || 'RQV-8821'
  })

  const [doctor, setDoctor] = useState<DoctorProfile>(() => {
    const saved = localStorage.getItem('resqvault_active_doctor')
    return saved ? JSON.parse(saved) : MOCK_DOCTOR
  })

  const [currentRole, setCurrentRole] = useState<'PATIENT' | 'PARAMEDIC' | 'DOCTOR'>('PATIENT')

  // Offline Dead Zone Mode
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(() => {
    return localStorage.getItem('resqvault_offline_mode') === 'true'
  })

  // Auth States
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [authModalTab, setAuthModalTab] = useState<'DOCTOR' | 'PATIENT'>('DOCTOR')
  const [isDoctorAuthenticated, setIsDoctorAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('resqvault_doctor_auth') === 'true'
  })
  const [isPatientAuthenticated, setIsPatientAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('resqvault_patient_auth') === 'true'
  })

  useEffect(() => {
    localStorage.setItem('resqvault_patients_v2', JSON.stringify(patients))
  }, [patients])

  useEffect(() => {
    localStorage.setItem('resqvault_active_id', activePatientId)
  }, [activePatientId])

  useEffect(() => {
    localStorage.setItem('resqvault_offline_mode', String(isOfflineMode))
  }, [isOfflineMode])

  useEffect(() => {
    localStorage.setItem('resqvault_doctor_auth', String(isDoctorAuthenticated))
  }, [isDoctorAuthenticated])

  useEffect(() => {
    localStorage.setItem('resqvault_patient_auth', String(isPatientAuthenticated))
  }, [isPatientAuthenticated])

  const activePatient = patients.find(p => p.id === activePatientId) || patients[0]

  const switchPatient = (id: string) => {
    if (patients.some(p => p.id === id)) {
      setActivePatientId(id)
    }
  }

  const getPatientById = (id: string): PatientProfile => {
    return patients.find(p => p.id.toUpperCase() === id.toUpperCase()) || activePatient
  }

  const updatePatientVitals = (vitals: Partial<PatientProfile>) => {
    setPatients(prev =>
      prev.map(p => (p.id === activePatientId ? { ...p, ...vitals } : p))
    )
    if (!isOfflineMode) {
      updatePatientBackend(activePatientId, vitals).catch(() => {})
    }
  }

  const addMedicalRecord = (record: Omit<MedicalRecord, 'id'>) => {
    const newRecord: MedicalRecord = {
      ...record,
      id: `rec-${Date.now()}`
    }
    setPatients(prev =>
      prev.map(p =>
        p.id === activePatientId
          ? { ...p, medicalRecords: [newRecord, ...p.medicalRecords] }
          : p
      )
    )
  }

  const addAccessLog = (log: Omit<AccessLog, 'id'>, targetPatientId?: string) => {
    const targetId = targetPatientId || activePatientId
    const newLog: AccessLog = {
      ...log,
      id: `log-${Date.now()}`
    }
    setPatients(prev =>
      prev.map(p =>
        p.id === targetId
          ? { ...p, accessLogs: [newLog, ...p.accessLogs] }
          : p
      )
    )
    if (!isOfflineMode) {
      logAccessEventBackend({
        patientId: targetId,
        doctorName: log.doctorName,
        doctorLicense: log.doctorLicense,
        hospitalName: log.hospitalName,
        purpose: log.purpose,
        verificationMethod: log.verificationMethod,
        status: log.status
      }).catch(() => {})
    }
  }

  const toggleOfflineMode = () => {
    setIsOfflineMode(prev => !prev)
  }

  const openAuthModal = (tab: 'DOCTOR' | 'PATIENT' = 'DOCTOR') => {
    setAuthModalTab(tab)
    setIsAuthModalOpen(true)
  }

  const closeAuthModal = () => {
    setIsAuthModalOpen(false)
  }

  const loginDoctor = (license: string, hospital: string) => {
    setDoctor(prev => ({
      ...prev,
      medicalRegId: license,
      hospital: hospital
    }))
    setIsDoctorAuthenticated(true)
    setIsAuthModalOpen(false)
  }

  const logoutDoctor = () => {
    setIsDoctorAuthenticated(false)
  }

  const loginPatient = (idOrAbha: string) => {
    const matched = patients.find(
      p => p.id.toLowerCase() === idOrAbha.toLowerCase() || idOrAbha.includes(p.id.split('-')[1])
    )
    if (matched) {
      setActivePatientId(matched.id)
    }
    setIsPatientAuthenticated(true)
    setIsAuthModalOpen(false)
  }

  const logoutPatient = () => {
    setIsPatientAuthenticated(false)
  }

  const createNewPatient = (
    profile: Omit<PatientProfile, 'id' | 'accessLogs' | 'medicalRecords'>
  ): PatientProfile => {
    const newId = `RQV-${Math.floor(1000 + Math.random() * 9000)}`
    const newPatient: PatientProfile = {
      ...profile,
      id: newId,
      accessLogs: [
        {
          id: `log-${Date.now()}`,
          doctorName: 'System Registration',
          doctorLicense: 'NHA-ABDM',
          hospitalName: 'ResQVault Health Identity Registry',
          timestamp: new Date().toLocaleString(),
          purpose: 'New Emergency ID Card & QR Created',
          verificationMethod: 'PATIENT_OTP',
          status: 'ACTIVE'
        }
      ],
      medicalRecords: []
    }
    setPatients(prev => [newPatient, ...prev])
    setActivePatientId(newId)
    setIsPatientAuthenticated(true)
    if (!isOfflineMode) {
      registerPatientBackend(newPatient).catch(() => {})
    }
    return newPatient
  }

  return (
    <AppContext.Provider
      value={{
        patient: activePatient,
        allPatients: patients,
        activePatientId,
        switchPatient,
        getPatientById,
        doctor,
        updatePatientVitals,
        addMedicalRecord,
        addAccessLog,
        currentRole,
        setCurrentRole,
        isOfflineMode,
        toggleOfflineMode,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        isDoctorAuthenticated,
        loginDoctor,
        logoutDoctor,
        isPatientAuthenticated,
        loginPatient,
        logoutPatient,
        createNewPatient
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within an AppProvider')
  return context
}

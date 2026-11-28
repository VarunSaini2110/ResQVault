export interface EmergencyContact {
  id: string
  name: string
  relationship: string
  phone: string
  email: string
  isPrimary: boolean
}

export interface MedicalRecord {
  id: string
  title: string
  category: 'LAB_REPORT' | 'SURGERY' | 'PRESCRIPTION' | 'DISCHARGE_SUMMARY'
  date: string
  doctorName: string
  hospitalName: string
  notes: string
  fileUrl?: string
  isEncrypted: boolean
}

export interface AccessLog {
  id: string
  doctorName: string
  doctorLicense: string
  hospitalName: string
  timestamp: string
  purpose: string
  verificationMethod: 'PATIENT_OTP' | 'EMERGENCY_SCAN'
  status: 'GRANTED' | 'ACTIVE' | 'EXPIRED'
}

export interface VitalsLog {
  date: string
  systolic: number
  diastolic: number
  glucose: number
  heartRate: number
}

export interface PatientProfile {
  id: string // e.g. "RQV-8821"
  name: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'
  organDonor: boolean
  emergencyContacts: EmergencyContact[]
  criticalAllergies: string[]
  chronicConditions: string[]
  currentMedications: string[]
  medicalRecords: MedicalRecord[]
  accessLogs: AccessLog[]
  vitalsHistory?: VitalsLog[]
  email: string
  phone: string
}

export interface DoctorProfile {
  id: string
  name: string
  email: string
  medicalRegId: string // e.g. "MCI-2019-8842"
  hospital: string
  specialization: string
  role: 'DOCTOR'
}

export type UserRole =
  | 'TRAUMA_DOCTOR'
  | 'FIRST_RESPONDER_PARAMEDIC'
  | 'CIVILIAN_PATIENT'
  | 'AMBULANCE_DISPATCHER'

export interface UserAccount {
  id: string
  name: string
  email: string
  role: UserRole
  identifier: string // MCI License / ABHA ID / EMT Badge / Dispatcher ID
  organization: string
}

export interface SystemNotification {
  id: string
  type: 'EMERGENCY_SCAN' | 'OTP_CONSENT' | 'DISPATCH_ALERT' | 'CLOUD_SYNC'
  title: string
  message: string
  timestamp: string
  patientId?: string
  read: boolean
  meta?: {
    coordinates?: { lat: number; lng: number }
    phone?: string
    email?: string
    otpCode?: string
    ambulanceUnit?: string
  }
}

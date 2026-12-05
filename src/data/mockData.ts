import type { PatientProfile, DoctorProfile } from '../types'
import { SAMPLE_CT_SCAN_SVG, SAMPLE_SURGERY_LAPAROSCOPY_SVG } from '../utils/medicalScans'

export const INITIAL_PATIENT: PatientProfile = {
  id: 'RQV-8821',
  name: 'Varun Saini',
  age: 21,
  gender: 'Male',
  bloodGroup: 'A+',
  organDonor: true,
  email: 'varun2319.be23@chitkara.edu.in',
  phone: '+91 87085 62470',
  criticalAllergies: [
    'Penicillin & Beta-Lactam Antibiotics (Severe Anaphylaxis Risk)',
    'Dust & Pollen Seasonal Allergy'
  ],
  chronicConditions: [
    'Mild Exercise-Induced Asthma'
  ],
  currentMedications: [
    'Albuterol Inhaler - as needed'
  ],
  emergencyContacts: [
    {
      id: 'c1',
      name: 'Big Bro',
      relationship: 'Brother',
      phone: '+91 87085 62470',
      email: 'varunsaini1410@gmail.com',
      isPrimary: true
    },
    {
      id: 'c2',
      name: 'Utkarsh Rohilla',
      relationship: 'Emergency Contact / Peer',
      phone: '+91 94781 19397',
      email: 'utkarsh2313.be23@chitkara.edu.in',
      isPrimary: false
    }
  ],
  medicalRecords: [
    {
      id: 'rec-0',
      title: 'Acute Cold & Upper Respiratory Infection',
      category: 'PRESCRIPTION',
      date: '2026-11-30',
      doctorName: 'Dr. Sameer Gupta, MD',
      hospitalName: 'Apollo Super Speciality Hospital',
      notes: 'Rx Prescribed: Azeethromycin 500mg\nClinical Notes: Take 1 tablet daily after food for 3 days. Adequate hydration advised.',
      fileUrl: '#',
      isEncrypted: true
    },
    {
      id: 'rec-1',
      title: 'Post-Trauma Abdominal Ultrasound & CT Scan',
      category: 'LAB_REPORT',
      date: '2026-08-14',
      doctorName: 'Dr. Sameer Gupta',
      hospitalName: 'Apollo Hospital, New Delhi',
      notes: 'No internal hemorrhaging observed. Spleen and liver intact.',
      fileUrl: SAMPLE_CT_SCAN_SVG,
      isEncrypted: true
    },
    {
      id: 'rec-2',
      title: 'Appendectomy Surgical Summary',
      category: 'SURGERY',
      date: '2024-03-22',
      doctorName: 'Dr. Neha Varma',
      hospitalName: 'Fortis Healthcare, Mohali',
      notes: 'Laparoscopic appendectomy performed without complications. Complete recovery.',
      fileUrl: SAMPLE_SURGERY_LAPAROSCOPY_SVG,
      isEncrypted: true
    },
    {
      id: 'rec-3',
      title: 'HbA1c Glycemic Evaluation & Endocrinology Plan',
      category: 'PRESCRIPTION',
      date: '2026-09-02',
      doctorName: 'Dr. R. K. Bansal',
      hospitalName: 'Max Super Speciality Hospital',
      notes: 'HbA1c level at 6.8%. Basal insulin dosage maintained.',
      fileUrl: '#',
      isEncrypted: true
    }
  ],
  accessLogs: [
    {
      id: 'log-1',
      doctorName: 'Dr. Sameer Gupta, MD',
      doctorLicense: 'MCI-2018-8842',
      hospitalName: 'Apollo Super Speciality Hospital',
      timestamp: '2026-11-30 14:15:22',
      purpose: 'Acute URI Prescription & Penicillin Allergy Check',
      verificationMethod: 'PATIENT_OTP',
      status: 'GRANTED'
    },
    {
      id: 'log-2',
      doctorName: 'Public Roadside QR Scan',
      doctorLicense: 'TIER-1 • ZERO-LOGIN',
      hospitalName: 'Hyderabad, Telangana • GPS Verified',
      timestamp: '2026-11-28 19:40:05',
      purpose: 'Golden Hour Triage ID Check (Blood A+ & ICE)',
      verificationMethod: 'EMERGENCY_SCAN',
      status: 'EXPIRED'
    }
  ],
  vitalsHistory: [
    { date: 'Nov 18', systolic: 120, diastolic: 80, glucose: 108, heartRate: 72 },
    { date: 'Nov 22', systolic: 118, diastolic: 78, glucose: 114, heartRate: 74 },
    { date: 'Nov 26', systolic: 122, diastolic: 81, glucose: 102, heartRate: 70 },
    { date: 'Nov 29', systolic: 119, diastolic: 79, glucose: 106, heartRate: 73 },
    { date: 'Dec 01', systolic: 118, diastolic: 78, glucose: 99, heartRate: 71 }
  ]
}

export const PATIENT_2: PatientProfile = {
  id: 'RQV-4102',
  name: 'Dr. Ananya Roy',
  age: 34,
  gender: 'Female',
  bloodGroup: 'B-',
  organDonor: true,
  email: 'ananya.roy@aiims.edu',
  phone: '+91 98112 34567',
  criticalAllergies: [
    'NSAIDs & Ibuprofen (Bronchospasm Risk)',
    'Sulfa Antibiotics (Severe Stevens-Johnson Risk)'
  ],
  chronicConditions: [
    'Cardiac Supraventricular Tachycardia (SVT)',
    'Pregnancy - 2nd Trimester (24 Weeks)'
  ],
  currentMedications: [
    'Metoprolol Tartrate - 25mg morning',
    'Prenatal Iron & Folic Acid Supplement'
  ],
  emergencyContacts: [
    {
      id: 'c2-1',
      name: 'Rohan Roy',
      relationship: 'Spouse',
      phone: '+91 98112 34568',
      email: 'rohan.roy@gmail.com',
      isPrimary: true
    }
  ],
  medicalRecords: [
    {
      id: 'rec-201',
      title: 'Fetal Anomaly & Obstetric 2D Ultrasound',
      category: 'LAB_REPORT',
      date: '2026-09-18',
      doctorName: 'Dr. Priya Nambiar',
      hospitalName: 'Apollo Cradle & Childrens Hospital',
      notes: 'Normal fetal anatomy and cardiac activity observed. Amniotic fluid index normal.',
      isEncrypted: true
    },
    {
      id: 'rec-202',
      title: 'Holter 24-Hour Arrhythmia Monitoring Report',
      category: 'LAB_REPORT',
      date: '2026-06-10',
      doctorName: 'Dr. Arvind Mehra',
      hospitalName: 'Medanta The Medicity',
      notes: 'Intermittent episodes of SVT noted. Advised continuation of low-dose beta blocker.',
      isEncrypted: true
    }
  ],
  accessLogs: [
    {
      id: 'log-201',
      doctorName: 'Dr. Priya Nambiar',
      doctorLicense: 'DMC-2015-9921',
      hospitalName: 'Apollo Cradle Obstetrics',
      timestamp: '2026-10-12 11:30:10',
      purpose: 'Routine Obstetric Consultation',
      verificationMethod: 'PATIENT_OTP',
      status: 'GRANTED'
    }
  ],
  vitalsHistory: [
    { date: 'Oct 1', systolic: 110, diastolic: 70, glucose: 95, heartRate: 82 },
    { date: 'Oct 7', systolic: 112, diastolic: 72, glucose: 98, heartRate: 85 },
    { date: 'Oct 14', systolic: 114, diastolic: 74, glucose: 92, heartRate: 80 },
    { date: 'Oct 21', systolic: 110, diastolic: 71, glucose: 94, heartRate: 84 },
    { date: 'Oct 25', systolic: 113, diastolic: 73, glucose: 96, heartRate: 81 }
  ]
}

export const PATIENT_3: PatientProfile = {
  id: 'RQV-7719',
  name: 'Col. Harpreet Singh (Retd.)',
  age: 68,
  gender: 'Male',
  bloodGroup: 'AB+',
  organDonor: false,
  email: 'harpreet.singh1958@gmail.com',
  phone: '+91 98450 11223',
  criticalAllergies: [
    'Latex Products (Severe Contact Dermatitis & Anaphylaxis)',
    'Morphine / Opiates (Severe Respiratory Depression)'
  ],
  chronicConditions: [
    'Permanent Dual-Chamber Pacemaker (Implanted 2023 - No MRI)',
    'Atrial Fibrillation on Active Anticoagulation (High Hemorrhage Risk)',
    'Chronic Kidney Disease Stage 2'
  ],
  currentMedications: [
    'Warfarin Sodium - 5mg daily (Target INR 2.0-3.0)',
    'Atorvastatin - 20mg bedtime',
    'Telmisartan - 40mg daily'
  ],
  emergencyContacts: [
    {
      id: 'c3-1',
      name: 'Gurmeet Kaur',
      relationship: 'Spouse',
      phone: '+91 98450 11224',
      email: 'gurmeet.kaur@gmail.com',
      isPrimary: true
    },
    {
      id: 'c3-2',
      name: 'Capt. Aman Singh',
      relationship: 'Son',
      phone: '+91 98450 11225',
      email: 'aman.singh@army.in',
      isPrimary: false
    }
  ],
  medicalRecords: [
    {
      id: 'rec-301',
      title: 'Pacemaker Implantation & Interrogation Report',
      category: 'SURGERY',
      date: '2023-11-04',
      doctorName: 'Dr. Ashok Seth',
      hospitalName: 'Fortis Escorts Heart Institute',
      notes: 'Medtronic Dual-Chamber Pacemaker implanted. MRI conditional precautions applied.',
      isEncrypted: true
    },
    {
      id: 'rec-302',
      title: 'Prothrombin Time & INR Anticoagulation Chart',
      category: 'LAB_REPORT',
      date: '2026-10-15',
      doctorName: 'Dr. S. K. Narang',
      hospitalName: 'Command Hospital Western Command',
      notes: 'INR level at 2.4 (Therapeutic range). Bleeding precautions reinforced.',
      isEncrypted: true
    }
  ],
  accessLogs: [
    {
      id: 'log-301',
      doctorName: 'Dr. Ashok Seth',
      doctorLicense: 'MCI-1991-2304',
      hospitalName: 'Fortis Escorts Heart Institute',
      timestamp: '2026-09-01 10:15:00',
      purpose: 'Biannual Pacemaker Battery & Impedance Check',
      verificationMethod: 'PATIENT_OTP',
      status: 'GRANTED'
    }
  ],
  vitalsHistory: [
    { date: 'Oct 1', systolic: 135, diastolic: 85, glucose: 130, heartRate: 64 },
    { date: 'Oct 7', systolic: 132, diastolic: 84, glucose: 128, heartRate: 62 },
    { date: 'Oct 14', systolic: 138, diastolic: 88, glucose: 135, heartRate: 65 },
    { date: 'Oct 21', systolic: 130, diastolic: 82, glucose: 125, heartRate: 63 },
    { date: 'Oct 25', systolic: 134, diastolic: 85, glucose: 132, heartRate: 64 }
  ]
}

export const ALL_PATIENTS: PatientProfile[] = [
  INITIAL_PATIENT,
  PATIENT_2,
  PATIENT_3
]

export const MOCK_DOCTOR: DoctorProfile = {
  id: 'doc-101',
  name: 'Dr. Sameer Gupta, MD',
  email: 'dr.gupta@apollo.org',
  medicalRegId: 'MCI-2018-8842',
  hospital: 'Apollo Super Speciality Hospital',
  specialization: 'Emergency Trauma & Critical Care',
  role: 'DOCTOR'
}

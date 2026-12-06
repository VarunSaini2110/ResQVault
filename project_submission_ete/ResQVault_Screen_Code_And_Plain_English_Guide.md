# ResQVault — Screen-by-Screen Code & Plain-English Guide
*(Use this during your viva when the Dean asks: **"Which file runs this screen? Show me the main code and explain what it does!"**)*

---

## Screen 1: App Navigation & Routes (`/` to all pages)
- **File Name:** `src/App.tsx` (60 lines)

### Main Code:
```tsx
<Routes>
  <Route element={<LayoutWithNav />}>
    <Route path="/" element={<LandingPage />} />
    <Route path="/dashboard" element={<PatientDashboardPage />} />
    <Route path="/doctor" element={<DoctorPortalPage />} />
    <Route path="/emergency/:patientId" element={<EmergencyTriagePage />} />
    <Route path="/scanner" element={<QRScannerPage />} />
    <Route path="/simulator" element={<EmergencySimulatorPage />} />
    <Route path="/architecture" element={<ArchitectureSecurityPage />} />
  </Route>
</Routes>
```

### Layman Explanation:
- Think of `App.tsx` as the **traffic controller** of the website.
- When you visit `/emergency/RQV-8821`, it opens the public Emergency screen; when you visit `/doctor`, it opens the Doctor Portal; when you visit `/dashboard`, it opens the Patient Profile. All pages share the same top navigation bar (`LayoutWithNav`).

---

## Screen 2: Shared App Brain & Cloud Sync (All Screens)
- **File Name:** `src/context/AppContext.tsx` (735 lines)

### Main Code (Session Login + Doctor-to-Patient Sync):
```tsx
const [isDoctorAuthenticated, setIsDoctorAuthenticated] = useState<boolean>(() => {
  return sessionStorage.getItem('resqvault_doctor_auth') === 'true'
})
const [isPatientAuthenticated, setIsPatientAuthenticated] = useState<boolean>(() => {
  return sessionStorage.getItem('resqvault_patient_auth') === 'true'
})

const addMedicalRecord = (record: Omit<MedicalRecord, 'id'>, targetPatientId?: string) => {
  const targetId = targetPatientId || activePatientId
  const newRecord: MedicalRecord = {
    ...record,
    id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  }
  setPatients(prev =>
    prev.map(p =>
      p.id.toUpperCase() === targetId.toUpperCase()
        ? { ...p, medicalRecords: [newRecord, ...(p.medicalRecords || [])] }
        : p
    )
  )
  if (!isOfflineMode) {
    syncMedicalRecordToSupabase(targetId, newRecord).catch(() => {})
  }
}
```

### Layman Explanation:
- This file is the **shared memory** for the entire app so every page sees the same patient records without having to log in again on each page.
- Login flags use `sessionStorage`, which means **closing the browser automatically logs you out**, while refreshing keeps your session.
- Whenever a doctor adds a prescription or scan, `addMedicalRecord` updates that exact patient's list immediately and also saves it to Supabase Cloud PostgreSQL.

---

## Screen 3: Home / Landing Page (`/`)
- **File Name:** `src/pages/LandingPage.tsx` (538 lines)

### Main Code (Live QR Link + Quick Demo Scan):
```tsx
const targetOrigin =
  typeof window !== 'undefined' && window.location.origin && !window.location.origin.includes('localhost')
    ? window.location.origin
    : 'https://res-q-vault.vercel.app'
const liveQrUrl = `${targetOrigin}/emergency/${selectedCaseId}`

const handleSimulateScan = (patientId: string) => {
  setIsScanning(true)
  switchPatient(patientId)
  setTimeout(() => {
    setIsScanning(false)
    navigate(`/emergency/${patientId}`)
  }, 900)
}
```

### Layman Explanation:
- The Home Page picks your website's live link and turns it into a **scannable QR code** (`liveQrUrl`) for the selected victim (`RQV-8821`).
- Clicking **"Scan Emergency QR Badge"** simulates pointing a phone camera at that card and jumps straight to the Emergency screen in under a second.

---

## Screen 4: Live Camera QR Scanner (`/scanner`)
- **File Name:** `src/pages/QRScannerPage.tsx` (385 lines)

### Main Code (Webcam + Auto QR Detection):
```tsx
const stream = await navigator.mediaDevices.getUserMedia({
  video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
})
streamRef.current = stream

if ('BarcodeDetector' in window) {
  const barcodeDetector = new (window as any).BarcodeDetector({ formats: ['qr_code'] })
  scanIntervalRef.current = setInterval(async () => {
    const barcodes = await barcodeDetector.detect(videoRef.current)
    if (barcodes.length > 0) {
      handleRawScanResult(barcodes[0].rawValue)
    }
  }, 300)
}
```

### Layman Explanation:
- This asks the phone/laptop for **back camera permission**, watches the live video feed every **300 milliseconds** using the browser's built-in QR detector, reads the patient ID inside the QR, plays a scan beep, and opens their emergency page automatically.

---

## Screen 5: Roadside Emergency Page (`/emergency/:patientId`)
- **File Name:** `src/pages/EmergencyTriagePage.tsx` (757 lines)

### Main Code (3-Step Location + WhatsApp SOS + Voice Readout):
```tsx
// 1. Live GPS -> Reverse Geocode -> IP Fallback
const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
  navigator.geolocation.getCurrentPosition(resolve, reject, {
    enableHighAccuracy: true, timeout: 7000, maximumAge: 10000
  })
})
const lat = Number(pos.coords.latitude.toFixed(6))
const lng = Number(pos.coords.longitude.toFixed(6))

// 2. 1-Tap WhatsApp SOS with Google Maps Pin
const text = `🚨 *RESQVAULT EMERGENCY TRAUMA SOS* 🚨\n` +
  `*Blood Group:* ${currentPatient.bloodGroup} | *Case ID:* ${currentPatient.id}\n` +
  `📍 *LIVE INCIDENT GPS LOCATION:* https://www.google.com/maps?q=${lat},${lng}`
return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(text)}`

// 3. Hands-Free Voice Readout
const utterance = new SpeechSynthesisUtterance(textToSpeak)
window.speechSynthesis.speak(utterance)
```

### Layman Explanation:
- Opens with **zero login** when a paramedic scans a QR card.
- It first tries the device's **real GPS**, finds the city name, or falls back to **IP location** if GPS permission is blocked.
- It puts a **Google Maps pin** + allergies right into a **WhatsApp SOS** message for Big Bro, reads the Blood Group and allergies out loud using the phone's voice synthesizer, and records the scan into the Audit Trail (with a 15-minute cooldown so refreshes don't create duplicates).

---

## Screen 6: Doctor Clinical Portal (`/doctor`)
- **File Name:** `src/pages/DoctorPortalPage.tsx` (1,261 lines)

### Main Code 1 — Deterministic Drug-Allergy Blocker (CDSS):
```tsx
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
  setDetectedConflict(null)
}, [prescribedDrugInput, recordNotes, recordTitle, currentPatient])
```

### Main Code 2 — 15-Minute OTP Timer & GCS Trauma Score:
```tsx
// 15-minute (900 second) auto-lock countdown
useEffect(() => {
  let timer: any
  if (isConsentVerified && sessionSeconds > 0) {
    timer = setInterval(() => {
      setSessionSeconds(prev => (prev > 0 ? prev - 1 : 0))
    }, 1000)
  }
  return () => clearInterval(timer)
}, [isConsentVerified, sessionSeconds])

// Glasgow Coma Scale score (3 to 15)
const totalGcs = gcsEye + gcsVerbal + gcsMotor
```

### Layman Explanation:
- **Drug Blocker:** Every time the doctor types a medicine name, the app immediately compares it against the patient's allergies (Penicillin, NSAIDs/Warfarin/Pregnancy, Morphine, Sulfa). If dangerous, it flashes a red warning and suggests safe alternatives like Azithromycin — using **strict rules instead of guessing AI** so there's zero error.
- **15-Min Timer & GCS:** After verifying the patient's 8-digit Email OTP, private records open for `900` seconds (`15:00`) before locking again. The GCS calculator adds Eye (`1–4`) + Verbal (`1–5`) + Motor (`1–6`); `8` or below warns **Severe Head Injury**.

---

## Screen 7: Patient Profile, Vitals, Cards & Audit (`/dashboard`)
- **File Name:** `src/pages/PatientDashboardPage.tsx` (2,443 lines)

### Main Code (Live Vitals Check-In + KPI Status + Audit Counters):
```tsx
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
  updatePatientVitals({ vitalsHistory: [...currentHistory, entry] })
}

// Live Audit Trail Counters
const allLogs = patient.accessLogs || []
const doctorOtpCount = allLogs.filter(l => l.verificationMethod === 'PATIENT_OTP').length
const emergencyScanCount = allLogs.filter(l => l.verificationMethod === 'EMERGENCY_SCAN').length
```

### Layman Explanation:
- **Vitals Tab:** When you add a BP, Glucose, and Heart Rate reading, it appends today's reading to your history, updates the **Recharts line graph** right away, recalculates your BP/Sugar health badges, and syncs to Supabase.
- **Audit Tab:** Counts every Roadside QR scan and Doctor OTP unlock live so the citizen can see exactly who viewed their health file, and exports everything via `downloadFhirBundle(patient)`.

---

## Supporting Files (Backend, OTP, Cards, Export & Database)

| Module | File Name | Main Responsibility (Layman Explanation) |
| :--- | :--- | :--- |
| **Cloud DB & Realtime** | `src/lib/supabase.ts` | Fetches patients, contacts, medical records, and audit logs from **Supabase PostgreSQL**, saves new updates, and listens live over WebSockets for new scans or doctor records. |
| **8-Digit Email OTP** | `src/lib/api.ts` | Calls `supabase.auth.signInWithOtp()` to send a real 8-digit OTP via Gmail SMTP and verifies it with `supabase.auth.verifyOtp()` (plus backup key `482910` for offline testing). |
| **300 DPI PNG Cards** | `src/utils/cardImageGenerator.ts` | Draws your blood group badge, allergy box, Big Bro contact, and QR code onto an HTML5 Canvas (`1050×600` Wallet, `700×700` Helmet, `600×1200` Lockscreen) and downloads it as PNG. |
| **Safe Scan Upload** | `src/utils/fileUpload.ts` | Shrinks large camera photos before saving so browser storage never overflows or turns blank, and supports PDF attachments up to `2.5 MB`. |
| **FHIR R4 Export** | `src/utils/fhirExport.ts` | Packages Patient info, Allergies, Conditions, Records, and Audit Events into a universal hospital JSON file (`HL7 FHIR R4`). |
| **Alert Beeps** | `src/utils/soundEffects.ts` | Generates scan & emergency alert chimes mathematically using the browser's `AudioContext` (works 100% offline with zero MP3 files). |
| **SQL Database Schema** | `supabase/schema.sql` | Defines the **5 linked PostgreSQL tables** (`patients`, `emergency_contacts`, `medical_records`, `access_logs`, `ambulance_dispatches`) plus Row-Level Security rules. |

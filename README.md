# ResQVault: A Health Identity and Emergency Medical Record Web Platform

> **Final Year Engineering Capstone • COOP-I Evaluation**  
> **Mentor Code:** CET1002509  
> **Authors:** Varun Saini (2310992319), Rashmika (2310990863), Utkarsh (2310992313), Bhumika (2310991555)

---

## 🚑 Project Overview

**ResQVault** is an emergency health identity and medical record web platform designed to eliminate diagnostic delays during the critical **"Golden Hour"** of vehicular and roadside medical trauma. 

Traditional Hospital Management Systems fail roadside responders because they lock records behind captive apps, patient passwords, or slow phone OTPs. **ResQVault** solves this with a **Dual-Tier Access Architecture**:

1. **Tier 1 (Public Zero-Login Triage)**: A physical QR card scanned by first responders loads immediately in any mobile browser in **under 2 seconds**, exposing critical triage vitals (Blood Group, Lethal Drug Allergies, Organ Donor status, Chronic Conditions) and a 1-tap emergency guardian call button (`tel:`). Scanning triggers native HTML5 Geolocation (`navigator.geolocation`) that dispatches incident coordinates to designated family guardians.
2. **Tier 2 (Sovereign Clinical History)**: Comprehensive diagnostic records (surgeries, CT/MRI radiology scans, detailed prescriptions) are encrypted under patient data sovereignty. Verified hospital physicians (Role-Based Access Control via MCI Medical Council Registration) request a time-limited 6-digit OTP dispatched to the patient's registered email/phone to decrypt records.
3. **Immutable Audit Trail**: Every public scan and doctor inquiry is cryptographically logged into a transparent audit trail visible to the patient.

---

## 🌟 Key Portals & Navigation

| Portal Tab | Route | User Persona | Core Clinical Capabilities |
| :--- | :--- | :--- | :--- |
| **Overview** | `/` | All Personas | System architecture, interactive trauma demonstration, security metrics. |
| **Triage** | `/emergency/:patientId` | Paramedic / First Responder | Zero-login vital badge (Blood O+, Penicillin anaphylaxis alert), 1-tap ICE call, browser GPS coordinates. |
| **Doctor** | `/doctor` | Verified MCI Physician | Verified MCI session (`MCI-2018-8842`), 6-digit OTP consent decryption, CDSS allergy contraindication checker. |
| **Vault** | `/dashboard` | Civilian Patient | Multi-format QR Studio (Wallet Card, Helmet Sticker, Wallpaper), vitals editor, immutable access audit ledger. |
| **Dispatch** | `/dispatch` | 108 Command Center | Real-time highway trauma telemetry, GPS accident mapping, and emergency unit tracking. |

---

## 🛠️ Technology Stack

- **Frontend Core**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Backend & Database**: Node.js REST API (`server/server.cjs`), SQLite (`server/resqvault.sqlite`), Supabase Cloud PostgreSQL
- **Security & RBAC**: Role-Based Access Control (`TRAUMA_DOCTOR`, `PARAMEDIC`, `PATIENT`, `DISPATCHER`), Dynamic 6-digit cryptographic consent OTP engine, DPDP Act 2023 compliance
- **Hardware Integration**: Offline SVG QR Matrix Studio (Wallet Card, Helmet Sticker, Lockscreen Wallpaper)
- **Emergency Geolocation**: Native HTML5 Geolocation API (`navigator.geolocation`) with simulated SMS/Email ICE beacon dispatch

---

## 📁 Repository Structure & Deliverables

```
├── project_submission_ete/                   # Official ETE Viva Deliverables
│   ├── Chitkara_COOP1_Project_Report.docx    # Formal Academic Project Report
│   ├── Chitkara_COOP1_Project_Presentation.pptx # 13-Slide ETE Viva Presentation
│   ├── Chitkara_COOP1_Presentation_Script.md # Slide-by-slide 10-minute speech script
│   └── Viva_Voce_Defense_Guide.md            # Comprehensive Examiner Q&A Guide
├── server/                                   # Backend API & Database
│   ├── server.cjs                            # Node.js REST API + Dev Explorer (/api-docs)
│   ├── db.cjs                                # SQLite 7-table schema & test-case seeds
│   └── database_schema.sql                   # Supabase Cloud PostgreSQL schema
├── src/                                      # React Frontend Application
│   ├── components/                           # ResQNavbar, AuthModal, QR Canvas, Layout
│   ├── context/AppContext.tsx                # Central State + API + Offline Fallback
│   ├── pages/                                # Triage, Doctor, Patient, Dispatch, Simulator
│   ├── lib/api.ts & supabase.ts              # API layer & Supabase cloud client
│   └── types/index.ts                        # TypeScript Clinical & Auth Interfaces
└── vite.config.ts                            # Unified single-port API reverse proxy
```

---

## 🚀 Getting Started

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Run Fullstack Platform (Unified Single-Port)
Run the Vite development server (proxies `/api` directly to backend):
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

To run the backend independently:
```bash
node server/server.cjs
```
API Documentation & Interactive Tester available at `http://localhost:3001/api-docs`.

### 3. Production Build
Verify TypeScript compilation and generate the optimized production bundle:
```bash
npm run build
```

---

## 🧪 Evaluation & Demo Walkthrough

1. **Step 1 — Overview**: Open `/` to view the system architecture and click **"Launch Paramedic View"**.
2. **Step 2 — Roadside Trauma**: At `/emergency/RQV-8821`, notice the zero-login blood group card, lethal penicillin allergy red alert, 1-tap call button, and dispatched GPS coordinates.
3. **Step 3 — Hospital Admission**: Navigate to `/doctor`. Review Dr. Sameer Gupta's verified MCI profile. Observe that confidential past surgeries and CT scans are locked. Click **"Request Patient Consent OTP"**, auto-fill or enter the generated passcode, and unlock the decrypted clinical records. Append a new consultation note.
4. **Step 4 — Patient Transparency**: Open `/dashboard`. View the printable physical QR card, update vitals, and review the **"Access Audit Trail"** tab to see timestamps and license numbers of everyone who accessed your profile.

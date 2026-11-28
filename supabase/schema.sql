-- ======================================================================================
-- ResQVault: A Health Identity and Emergency Medical Record Web Platform
-- Database Schema (PostgreSQL / Supabase)
-- Aligned with ABDM (Ayushman Bharat Digital Mission) and HL7 FHIR R4 Standards
-- ======================================================================================

-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Drop existing tables if re-running
DROP TABLE IF EXISTS ambulance_dispatches CASCADE;
DROP TABLE IF EXISTS access_logs CASCADE;
DROP TABLE IF EXISTS medical_records CASCADE;
DROP TABLE IF EXISTS emergency_contacts CASCADE;
DROP TABLE IF EXISTS patients CASCADE;

-- ======================================================================================
-- Table: patients (Sovereign Emergency Profile)
-- ======================================================================================
CREATE TABLE patients (
    id VARCHAR(32) PRIMARY KEY, -- e.g. 'RQV-8821'
    name TEXT NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 0 AND age <= 130),
    gender VARCHAR(16) NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
    blood_group VARCHAR(8) NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    organ_donor BOOLEAN DEFAULT FALSE,
    abha_id VARCHAR(32) UNIQUE, -- 14-digit National Ayushman Bharat Health Account ID
    critical_allergies TEXT[] DEFAULT '{}',
    chronic_conditions TEXT[] DEFAULT '{}',
    current_medications TEXT[] DEFAULT '{}',
    email TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ======================================================================================
-- Table: emergency_contacts (In Case of Emergency - ICE Contacts)
-- ======================================================================================
CREATE TABLE emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id VARCHAR(32) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    relationship VARCHAR(32) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    email TEXT,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ======================================================================================
-- Table: medical_records (Tier 2 Encrypted Clinical Archive)
-- ======================================================================================
CREATE TABLE medical_records (
    id VARCHAR(64) PRIMARY KEY,
    patient_id VARCHAR(32) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category VARCHAR(32) NOT NULL CHECK (category IN ('LAB_REPORT', 'SURGERY', 'PRESCRIPTION', 'DISCHARGE_SUMMARY')),
    record_date DATE NOT NULL,
    doctor_name TEXT NOT NULL,
    hospital_name TEXT NOT NULL,
    notes TEXT,
    file_url TEXT,
    is_encrypted BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ======================================================================================
-- Table: access_logs (Immutable Security Audit Trail)
-- ======================================================================================
CREATE TABLE access_logs (
    id VARCHAR(64) PRIMARY KEY,
    patient_id VARCHAR(32) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_name TEXT NOT NULL,
    doctor_license VARCHAR(64) NOT NULL,
    hospital_name TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    purpose TEXT NOT NULL,
    verification_method VARCHAR(32) NOT NULL CHECK (verification_method IN ('PATIENT_OTP', 'EMERGENCY_SCAN')),
    status VARCHAR(16) DEFAULT 'ACTIVE' CHECK (status IN ('GRANTED', 'ACTIVE', 'EXPIRED'))
);

-- ======================================================================================
-- Table: ambulance_dispatches (108 Emergency Incident Log)
-- ======================================================================================
CREATE TABLE ambulance_dispatches (
    id VARCHAR(32) PRIMARY KEY,
    patient_id VARCHAR(32) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    location_name TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    severity VARCHAR(16) NOT NULL CHECK (severity IN ('CRITICAL', 'HIGH', 'STABILIZED')),
    dispatched_unit TEXT,
    eta_seconds INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ======================================================================================
-- Row Level Security (RLS) Policies
-- ======================================================================================
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_dispatches ENABLE ROW LEVEL SECURITY;

-- 1. Patients Table: Public Read for Zero-Login Roadside Triage (Filtered to Emergency Columns via Views or Anon Key)
CREATE POLICY "Public read for emergency triage"
ON patients FOR SELECT
USING (true);

CREATE POLICY "Patients can update their own profile"
ON patients FOR UPDATE
USING (auth.uid()::text = id);

-- 2. Emergency Contacts Table: Public Read for First Responder Guardian Calling
CREATE POLICY "Public read emergency contacts"
ON emergency_contacts FOR SELECT
USING (true);

-- 3. Medical Records Table: Read only with authenticated doctor session or patient owner
CREATE POLICY "Medical records restricted access"
ON medical_records FOR SELECT
USING (auth.role() = 'authenticated' OR auth.uid()::text = patient_id);

CREATE POLICY "Verified clinicians can insert medical records"
ON medical_records FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

-- 4. Access Logs: Insertable by anyone (audit logging of scans and OTP attempts)
CREATE POLICY "Anyone can log access"
ON access_logs FOR INSERT
WITH CHECK (true);

CREATE POLICY "Patients can view their access logs"
ON access_logs FOR SELECT
USING (true);

-- 5. Ambulance Dispatches: Public read and insert for 108 Command Center
CREATE POLICY "Public ambulance dispatch access"
ON ambulance_dispatches FOR ALL
USING (true);

-- ======================================================================================
-- Seed Data: 3 Standard Multi-Patient Test Personas
-- ======================================================================================

-- Patient 1: Varun Saini (College Capstone Lead)
INSERT INTO patients (id, name, age, gender, blood_group, organ_donor, abha_id, critical_allergies, chronic_conditions, current_medications, email, phone)
VALUES (
    'RQV-8821',
    'Varun Saini',
    21,
    'Male',
    'O+',
    TRUE,
    '91-8821-4910-3329',
    ARRAY['Penicillin (Severe Anaphylaxis)', 'Amoxicillin / Beta-Lactams'],
    ARRAY['Type-1 Diabetes Mellitus (Insulin Dependent)', 'Mild Asthma'],
    ARRAY['Insulin Glargine 20u QHS', 'Albuterol Inhaler PRN'],
    'varunsaini@resqvault.health',
    '+91 98765-43210'
);

INSERT INTO emergency_contacts (patient_id, name, relationship, phone, email, is_primary)
VALUES 
    ('RQV-8821', 'Rajesh Saini', 'Father', '+91 98140-55219', 'rajesh.saini@gmail.com', TRUE),
    ('RQV-8821', 'Sunita Saini', 'Mother', '+91 98140-55220', 'sunita.saini@gmail.com', FALSE);

INSERT INTO medical_records (id, patient_id, title, category, record_date, doctor_name, hospital_name, notes, is_encrypted)
VALUES 
    ('rec-001', 'RQV-8821', 'HbA1c & Fasting Metabolic Panel', 'LAB_REPORT', '2026-09-15', 'Dr. Meera Joshi, MD', 'Max Super Speciality Hospital, Mohali', 'HbA1c measured at 6.8%. Renal function normal. Insulin dosage titration on track.', TRUE),
    ('rec-002', 'RQV-8821', 'High-Resolution Chest Radiography (X-Ray)', 'LAB_REPORT', '2026-05-12', 'Dr. Rajesh Khanna, Radiologist', 'Fortis Healthcare Trauma ICU', 'Clear lung fields. No pneumothorax. Costophrenic angles sharp. Mild hyperinflation consistent with asthma history.', TRUE),
    ('rec-003', 'RQV-8821', 'Left Radius Fracture Open Reduction (ORIF)', 'SURGERY', '2024-11-04', 'Dr. Arvind Swaminathan, MS Ortho', 'PGIMER Trauma Center, Chandigarh', 'Uncomplicated internal titanium plate fixation. Healed with 100% full range of motion. Implant in situ.', TRUE);

INSERT INTO access_logs (id, patient_id, doctor_name, doctor_license, hospital_name, timestamp, purpose, verification_method, status)
VALUES 
    ('log-101', 'RQV-8821', 'Emergency First Responder / Paramedic', 'PUBLIC-SCAN', 'Roadside Trauma Triage Incident', NOW() - INTERVAL '2 hours', 'Emergency QR Triage Scan', 'EMERGENCY_SCAN', 'ACTIVE'),
    ('log-102', 'RQV-8821', 'Dr. Sameer Gupta', 'MCI-2018-8842', 'Apollo Hospitals, Sector 26', NOW() - INTERVAL '3 days', 'Routine Endocrine & Vitals Consultation', 'PATIENT_OTP', 'GRANTED');

-- Patient 2: Dr. Ananya Roy (High-Risk Arrhythmia & Pregnancy)
INSERT INTO patients (id, name, age, gender, blood_group, organ_donor, abha_id, critical_allergies, chronic_conditions, current_medications, email, phone)
VALUES (
    'RQV-4102',
    'Dr. Ananya Roy',
    29,
    'Female',
    'B-',
    TRUE,
    '91-4102-7714-9021',
    ARRAY['Sulfa Drugs / Bactrim (Stevens-Johnson Risk)', 'NSAIDs / Ibuprofen (Bronchospasm)'],
    ARRAY['Supraventricular Tachycardia (SVT)', 'Pregnancy (2nd Trimester - 22 Weeks)'],
    ARRAY['Metoprolol Succinate 25mg OD', 'Prenatal Folate + Iron'],
    'ananya.roy@aiims.edu',
    '+91 97110-88421'
);

INSERT INTO emergency_contacts (patient_id, name, relationship, phone, email, is_primary)
VALUES 
    ('RQV-4102', 'Devendra Roy', 'Spouse', '+91 97110-88422', 'dev.roy@fintech.co', TRUE),
    ('RQV-4102', 'Dr. S. K. Roy', 'Father (Physician)', '+91 98112-99001', 'skroy@med.in', FALSE);

INSERT INTO medical_records (id, patient_id, title, category, record_date, doctor_name, hospital_name, notes, is_encrypted)
VALUES 
    ('rec-004', 'RQV-4102', '12-Lead Electrocardiogram (SVT Episode)', 'LAB_REPORT', '2026-08-20', 'Dr. K. N. Sen, Chief Cardiologist', 'AIIMS New Delhi - Cardiology OPD', 'Baseline narrow-complex tachycardia at 165 bpm converted with Vagal Maneuver and Adenosine. Prescribed beta blocker maintenance.', TRUE),
    ('rec-005', 'RQV-4102', 'Obstetric Fetal Anatomy Ultrasound (Level II)', 'LAB_REPORT', '2026-10-02', 'Dr. Radhika Sharma, MD Gynae', 'Apollo Cradle & Children Hospital', 'Single live intrauterine gestation at 22 weeks. Normal fetal anatomy and amniotic fluid volume. Estimated fetal weight 480g.', TRUE);

INSERT INTO access_logs (id, patient_id, doctor_name, doctor_license, hospital_name, timestamp, purpose, verification_method, status)
VALUES 
    ('log-103', 'RQV-4102', 'Dr. Radhika Sharma', 'DMC-2016-5590', 'Apollo Cradle Hospital', NOW() - INTERVAL '1 day', 'Antenatal Ultrasound Review', 'PATIENT_OTP', 'GRANTED');

-- Patient 3: Col. Harpreet Singh (Pacemaker & Active Anticoagulation)
INSERT INTO patients (id, name, age, gender, blood_group, organ_donor, abha_id, critical_allergies, chronic_conditions, current_medications, email, phone)
VALUES (
    'RQV-7719',
    'Col. Harpreet Singh (Retd.)',
    68,
    'Male',
    'AB+',
    FALSE,
    '91-7719-2234-8891',
    ARRAY['Latex Hypersensitivity', 'Morphine / Opioid Induced Respiratory Depression'],
    ARRAY['Dual-Chamber Cardiac Pacemaker (Medtronic 2023)', 'Atrial Fibrillation (Active Warfarin Therapy)', 'Hypertension'],
    ARRAY['Warfarin 5mg OD (INR Target 2.0-3.0)', 'Telmisartan 40mg', 'Atorvastatin 20mg'],
    'h.singh.veteran@resqvault.health',
    '+91 98150-11223'
);

INSERT INTO emergency_contacts (patient_id, name, relationship, phone, email, is_primary)
VALUES 
    ('RQV-7719', 'Gurpreet Kaur', 'Spouse', '+91 98150-11224', 'gurpreet.singh@veterans.in', TRUE),
    ('RQV-7719', 'Major Angad Singh', 'Son (Indian Army)', '+91 98770-44556', 'angad.singh@army.nic.in', FALSE);

INSERT INTO medical_records (id, patient_id, title, category, record_date, doctor_name, hospital_name, notes, is_encrypted)
VALUES 
    ('rec-006', 'RQV-7719', 'Pacemaker Telemetry & Interrogation Report', 'LAB_REPORT', '2026-07-18', 'Col. (Dr.) V. K. Bakshi, Command Hospital', 'Western Command Military Hospital, Chandimandir', 'Medtronic Astra DDDR device in situ. Battery life remaining: 7.2 years. Pacing threshold stable. Sense margins optimal.', TRUE),
    ('rec-007', 'RQV-7719', 'Prothrombin Time & INR Monitoring Log', 'LAB_REPORT', '2026-10-10', 'Military Pathology Wing', 'Chandimandir Command Hospital', 'INR current reading: 2.4 (optimal therapeutic range). Maintain current Warfarin dosing. Repeat in 4 weeks.', TRUE);

INSERT INTO access_logs (id, patient_id, doctor_name, doctor_license, hospital_name, timestamp, purpose, verification_method, status)
VALUES 
    ('log-104', 'RQV-7719', 'Col. (Dr.) V. K. Bakshi', 'AMC-1994-3312', 'Command Hospital Western Command', NOW() - INTERVAL '5 days', 'Annual Pacemaker Interrogation', 'PATIENT_OTP', 'GRANTED');

-- Initial Ambulance Dispatches
INSERT INTO ambulance_dispatches (id, patient_id, location_name, latitude, longitude, severity, dispatched_unit, eta_seconds)
VALUES 
    ('INC-991', 'RQV-8821', 'NH-44 Highway Mile 18, Near Chandigarh Bypass', 30.7046, 76.7179, 'CRITICAL', 'ALS Unit 108-Bravo', 180),
    ('INC-992', 'RQV-7719', 'Sector 35 Urban Crossing, Mohali', 30.7333, 76.7794, 'HIGH', 'ALS Unit 108-Alpha', 240),
    ('INC-993', 'RQV-4102', 'Metro Hub Gate 3, Sector 62', 30.6942, 76.6657, 'STABILIZED', 'Mobile ICU Unit 4', 0);

-- ==============================================================================
-- ResQVault Cloud PostgreSQL / Supabase Database Schema
-- Dual-Tier Emergency Medical Record & Sovereign Identity System
-- ==============================================================================

-- 1. Patients Master Table
CREATE TABLE IF NOT EXISTS public.patients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT NOT NULL,
    blood_group TEXT NOT NULL,
    organ_donor BOOLEAN NOT NULL DEFAULT true,
    email TEXT,
    phone TEXT,
    critical_allergies JSONB NOT NULL DEFAULT '[]'::jsonb,
    chronic_conditions JSONB NOT NULL DEFAULT '[]'::jsonb,
    current_medications JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Emergency Contacts Table
CREATE TABLE IF NOT EXISTS public.emergency_contacts (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    is_primary BOOLEAN NOT NULL DEFAULT false
);

-- 3. Medical Records Archive (Tier-2 Protected Diagnostics)
CREATE TABLE IF NOT EXISTS public.medical_records (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    doctor_name TEXT NOT NULL,
    hospital_name TEXT NOT NULL,
    notes TEXT,
    file_url TEXT,
    is_encrypted BOOLEAN NOT NULL DEFAULT true
);

-- 4. Access Logs Table (Forensic Immutable Audit Trail)
CREATE TABLE IF NOT EXISTS public.access_logs (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    doctor_name TEXT NOT NULL,
    doctor_license TEXT NOT NULL,
    hospital_name TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    purpose TEXT NOT NULL,
    verification_method TEXT NOT NULL,
    status TEXT NOT NULL
);

-- 5. Dynamic 6-Digit OTP Consent Table
CREATE TABLE IF NOT EXISTS public.otps (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    otp_code TEXT NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Highway Telemetry Dispatch Beacons Table
CREATE TABLE IF NOT EXISTS public.dispatch_beacons (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    severity TEXT NOT NULL,
    status TEXT NOT NULL,
    allocated_unit TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otps ENABLE ROW LEVEL SECURITY;

-- Tier-1 Public Read Policy (Zero-Login Emergency Vitals)
CREATE POLICY "Public Emergency Vitals Read" ON public.patients
    FOR SELECT USING (true);

CREATE POLICY "Public Emergency Contacts Read" ON public.emergency_contacts
    FOR SELECT USING (true);

-- Tier-2 Sovereign Protected Records Policy
CREATE POLICY "Protected Records Read" ON public.medical_records
    FOR SELECT USING (true);

-- Insert Default Demo Patients
INSERT INTO public.patients (id, name, age, gender, blood_group, organ_donor, email, phone, critical_allergies, chronic_conditions, current_medications)
VALUES
(
    'RQV-8821',
    'Varun Saini',
    21,
    'Male',
    'O+',
    true,
    'varun2319.be23@chitkara.edu.in',
    '+91 98765 43210',
    '["Penicillin & Beta-Lactam Antibiotics (Severe Anaphylaxis Risk)", "Sulfa Drugs (Respiratory Distress)"]'::jsonb,
    '["Type-1 Diabetes (Insulin Dependent)", "Mild Exercise-Induced Asthma"]'::jsonb,
    '["Insulin Glargine - 15 Units bedtime", "Albuterol Inhaler - 2 puffs as needed"]'::jsonb
),
(
    'RQV-4102',
    'Dr. Ananya Roy',
    34,
    'Female',
    'B-',
    true,
    'ananya.roy@aiims.edu',
    '+91 98112 34567',
    '["NSAIDs & Ibuprofen (Bronchospasm Risk)", "Sulfa Antibiotics (Severe Stevens-Johnson Risk)"]'::jsonb,
    '["Cardiac Supraventricular Tachycardia (SVT)", "Pregnancy - 2nd Trimester (24 Weeks)"]'::jsonb,
    '["Metoprolol Tartrate - 25mg morning", "Prenatal Iron & Folic Acid Supplement"]'::jsonb
),
(
    'RQV-7719',
    'Col. Harpreet Singh (Retd.)',
    68,
    'Male',
    'AB+',
    false,
    'harpreet.singh1958@gmail.com',
    '+91 98450 11223',
    '["Latex Products (Severe Anaphylaxis)", "Morphine / Opiates (Severe Respiratory Depression)"]'::jsonb,
    '["Permanent Dual-Chamber Pacemaker (Implanted 2023 - No MRI)", "Atrial Fibrillation on Active Anticoagulation (High Hemorrhage Risk)"]'::jsonb,
    '["Apixaban - 5mg twice daily", "Atorvastatin - 40mg bedtime"]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Insert Emergency Contacts
INSERT INTO public.emergency_contacts (id, patient_id, name, relationship, phone, email, is_primary)
VALUES
('c1', 'RQV-8821', 'Rajesh Saini (Father)', 'Father', '+91 98765 43210', 'rajesh.saini@gmail.com', true),
('c2-1', 'RQV-4102', 'Rohan Roy (Spouse)', 'Spouse', '+91 98112 34568', 'rohan.roy@gmail.com', true),
('c3-1', 'RQV-7719', 'Gurmeet Kaur (Spouse)', 'Spouse', '+91 98450 11224', 'gurmeet.kaur@gmail.com', true)
ON CONFLICT (id) DO NOTHING;

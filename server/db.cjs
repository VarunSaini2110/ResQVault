const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

const DB_PATH = path.join(__dirname, 'resqvault.sqlite');

let db = null;

function getDb() {
  if (!db) {
    db = new DatabaseSync(DB_PATH);
    initTables();
    seedDefaultData();
  }
  return db;
}

function initTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL, -- CIVILIAN_PATIENT, FIRST_RESPONDER_PARAMEDIC, TRAUMA_DOCTOR, AMBULANCE_DISPATCHER
      identifier TEXT NOT NULL, -- MCI License / ABHA ID / EMT Badge
      organization TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      blood_group TEXT NOT NULL,
      organ_donor INTEGER NOT NULL DEFAULT 1,
      email TEXT,
      phone TEXT,
      critical_allergies TEXT NOT NULL, -- JSON array
      chronic_conditions TEXT NOT NULL, -- JSON array
      current_medications TEXT NOT NULL, -- JSON array
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS emergency_contacts (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      name TEXT NOT NULL,
      relationship TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      is_primary INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS medical_records (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      doctor_name TEXT NOT NULL,
      hospital_name TEXT NOT NULL,
      notes TEXT,
      file_url TEXT,
      is_encrypted INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS access_logs (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      doctor_name TEXT NOT NULL,
      doctor_license TEXT NOT NULL,
      hospital_name TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      purpose TEXT NOT NULL,
      verification_method TEXT NOT NULL,
      status TEXT NOT NULL,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS otps (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      otp_code TEXT NOT NULL,
      destination_phone TEXT NOT NULL,
      destination_email TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS dispatch_beacons (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      severity TEXT NOT NULL,
      status TEXT NOT NULL,
      allocated_unit TEXT,
      created_at TEXT NOT NULL
    );
  `);
}

function seedDefaultData() {
  const now = new Date().toISOString();

  // 1. Seed RBAC Users
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (userCount.count === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (id, name, email, role, identifier, organization, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertUser.run('u-doc-1', 'Dr. Sameer Gupta', 'doctor@aiims.edu', 'TRAUMA_DOCTOR', 'MCI-2018-8842', 'AIIMS Trauma Center, New Delhi', now);
    insertUser.run('u-pat-1', 'Varun Saini', 'varun2319.be23@chitkara.edu.in', 'CIVILIAN_PATIENT', 'ABHA-91-8821-4910-3329', 'National Health Authority (ABDM)', now);
    insertUser.run('u-emt-1', 'Paramedic Team 108', 'emt108@punjab.gov.in', 'FIRST_RESPONDER_PARAMEDIC', 'PB-EMT-4410', 'Punjab State Trauma Emergency Service', now);
    insertUser.run('u-dsp-1', 'Highway Command Dispatcher', 'dispatch@108emergency.in', 'AMBULANCE_DISPATCHER', 'PB-DSP-0108', 'State Emergency 108 Telemetry Grid', now);
  }

  // 2. Seed Patients
  const patientCount = db.prepare('SELECT COUNT(*) as count FROM patients').get();
  if (patientCount.count === 0) {
    const insertPatient = db.prepare(`
      INSERT INTO patients (id, name, age, gender, blood_group, organ_donor, email, phone, critical_allergies, chronic_conditions, current_medications, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertContact = db.prepare(`
      INSERT INTO emergency_contacts (id, patient_id, name, relationship, phone, email, is_primary)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const insertRecord = db.prepare(`
      INSERT INTO medical_records (id, patient_id, title, category, date, doctor_name, hospital_name, notes, file_url, is_encrypted)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertLog = db.prepare(`
      INSERT INTO access_logs (id, patient_id, doctor_name, doctor_license, hospital_name, timestamp, purpose, verification_method, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Patient 1: Varun Saini (O+ Motorcyclist)
    insertPatient.run(
      'RQV-8821',
      'Varun Saini',
      21,
      'Male',
      'O+',
      1,
      'varun2319.be23@chitkara.edu.in',
      '+91 98765 43210',
      JSON.stringify(['Penicillin & Beta-Lactam Antibiotics (Severe Anaphylaxis Risk)', 'Sulfa Drugs (Respiratory Distress)']),
      JSON.stringify(['Type-1 Diabetes (Insulin Dependent)', 'Mild Exercise-Induced Asthma']),
      JSON.stringify(['Insulin Glargine - 15 Units bedtime', 'Albuterol Inhaler - 2 puffs as needed']),
      now
    );
    insertContact.run('c1', 'RQV-8821', 'Rajesh Saini (Father)', 'Father', '+91 98765 43210', 'rajesh.saini@gmail.com', 1);
    insertContact.run('c2', 'RQV-8821', 'Sunita Saini (Mother)', 'Mother', '+91 98765 43211', 'sunita.saini@gmail.com', 0);

    insertRecord.run('rec-1', 'RQV-8821', 'Post-Trauma Abdominal Ultrasound & CT Scan', 'LAB_REPORT', '2026-08-14', 'Dr. Sameer Gupta', 'Apollo Hospital Emergency Trauma Unit', 'No internal organ hemorrhaging. Spleen and liver intact.', '#', 1);
    insertRecord.run('rec-2', 'RQV-8821', 'Appendectomy Surgical Summary', 'SURGERY', '2024-03-22', 'Dr. Neha Varma', 'Fortis Healthcare, Mohali', 'Laparoscopic appendectomy performed under general anesthesia without complications.', '#', 1);
    insertRecord.run('rec-3', 'RQV-8821', 'HbA1c Glycemic Evaluation & Endocrinology Plan', 'PRESCRIPTION', '2026-09-02', 'Dr. R. K. Bansal', 'Max Super Speciality Hospital', 'HbA1c level at 6.8%. Basal insulin regimen maintained.', '#', 1);

    insertLog.run('log-1', 'RQV-8821', 'Dr. Sameer Gupta', 'MCI-2018-8842', 'Apollo Hospital Emergency Unit', '2026-10-25 14:15:22', 'Acute Emergency Triage Assessment', 'PATIENT_OTP', 'GRANTED');
    insertLog.run('log-2', 'RQV-8821', 'EMT Unit 108 (Paramedic Team)', 'PB-EMT-4410', 'Civil Hospital Trauma Response', '2026-10-24 22:40:05', 'Roadside Trauma Triage QR Scan', 'EMERGENCY_SCAN', 'EXPIRED');

    // Patient 2: Dr. Ananya Roy (B- Pregnant / SVT)
    insertPatient.run(
      'RQV-4102',
      'Dr. Ananya Roy',
      34,
      'Female',
      'B-',
      1,
      'ananya.roy@aiims.edu',
      '+91 98112 34567',
      JSON.stringify(['NSAIDs & Ibuprofen (Bronchospasm Risk)', 'Sulfa Antibiotics (Severe Stevens-Johnson Risk)']),
      JSON.stringify(['Cardiac Supraventricular Tachycardia (SVT)', 'Pregnancy - 2nd Trimester (24 Weeks)']),
      JSON.stringify(['Metoprolol Tartrate - 25mg morning', 'Prenatal Iron & Folic Acid Supplement']),
      now
    );
    insertContact.run('c2-1', 'RQV-4102', 'Rohan Roy (Spouse)', 'Spouse', '+91 98112 34568', 'rohan.roy@gmail.com', 1);
    insertRecord.run('rec-201', 'RQV-4102', 'Fetal Anomaly & Obstetric 2D Ultrasound', 'LAB_REPORT', '2026-09-18', 'Dr. Priya Nambiar', 'Apollo Cradle Obstetrics', 'Normal fetal anatomy and cardiac activity observed. Amniotic fluid index normal.', '#', 1);

    // Patient 3: Col. Harpreet Singh (AB+ Pacemaker)
    insertPatient.run(
      'RQV-7719',
      'Col. Harpreet Singh (Retd.)',
      68,
      'Male',
      'AB+',
      0,
      'harpreet.singh1958@gmail.com',
      '+91 98450 11223',
      JSON.stringify(['Latex Products (Severe Anaphylaxis)', 'Morphine / Opiates (Severe Respiratory Depression)']),
      JSON.stringify(['Permanent Dual-Chamber Pacemaker (Implanted 2023 - No MRI)', 'Atrial Fibrillation on Active Anticoagulation (High Hemorrhage Risk)']),
      JSON.stringify(['Apixaban - 5mg twice daily', 'Atorvastatin - 40mg bedtime']),
      now
    );
    insertContact.run('c3-1', 'RQV-7719', 'Gurmeet Kaur (Spouse)', 'Spouse', '+91 98450 11224', 'gurmeet.kaur@gmail.com', 1);
    insertRecord.run('rec-301', 'RQV-7719', 'Pacemaker Telemetry & Dual-Chamber Interrogation Report', 'LAB_REPORT', '2026-07-11', 'Dr. V. K. Chopra', 'Army Hospital R&R', 'Pacemaker battery life estimated at 8.4 years. Normal dual-chamber pacing verified.', '#', 1);

    console.log('✅ SQLite Database successfully initialized and seeded with RBAC users & patient profiles.');
  }
}

module.exports = {
  getDb
};

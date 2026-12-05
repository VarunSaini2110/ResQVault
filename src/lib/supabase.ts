import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

/**
 * Checks if real Supabase Cloud credentials are configured in the environment.
 */
export const isSupabaseConfigured = (): boolean => {
  return (
    Boolean(supabaseUrl) &&
    Boolean(supabaseAnonKey) &&
    !supabaseUrl.includes('placeholder-project') &&
    !supabaseAnonKey.includes('placeholder-key')
  )
}

// Fallback placeholder credentials to prevent initialization errors if unconfigured
export const supabase = createClient(
  supabaseUrl || 'https://placeholder-project.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
)

export type { User } from '@supabase/supabase-js'

/**
 * Real-time Supabase Cloud PostgreSQL Sync helpers
 */
const cpid = (v: any) => String(v || '').toUpperCase()

function mapCloudPatientRow(
  row: any,
  allContacts: any[] = [],
  allLogs: any[] = [],
  allRecords: any[] = []
) {
  const pid = row.id
  const matchedContacts = allContacts
    .filter((c: any) => c.patient_id && c.patient_id.toUpperCase() === pid.toUpperCase())
    .map((c: any) => ({
      id: String(c.id),
      name: c.name || 'Guardian',
      relationship: c.relationship || 'Family',
      phone: c.phone || '',
      email: c.email || '',
      isPrimary: Boolean(c.is_primary)
    }))

  const matchedLogs = allLogs
    .filter((l: any) => l.patient_id && l.patient_id.toUpperCase() === pid.toUpperCase())
    .map((l: any) => ({
      id: String(l.id || `log-${Date.now()}`),
      doctorName: l.doctor_name || 'Physician',
      doctorLicense: l.doctor_license || 'NMC',
      hospitalName: l.hospital_name || 'Hospital',
      timestamp: l.timestamp ? new Date(l.timestamp).toLocaleString() : new Date().toLocaleString(),
      purpose: l.purpose || 'Verification',
      verificationMethod: l.verification_method === 'EMERGENCY_SCAN' ? 'EMERGENCY_SCAN' : 'PATIENT_OTP',
      status: l.status || 'GRANTED'
    }))

  const matchedRecords = allRecords
    .filter((r: any) => r.patient_id && cpid(r.patient_id) === cpid(pid))
    .map((r: any) => ({
      id: String(r.id),
      title: r.title || 'Clinical Record',
      category: r.category || 'PRESCRIPTION',
      date: r.date || r.record_date || new Date().toISOString().split('T')[0],
      doctorName: r.doctor_name || 'Attending Physician',
      hospitalName: r.hospital_name || 'Hospital',
      notes: r.notes || '',
      fileUrl: r.file_url || undefined,
      isEncrypted: r.is_encrypted !== undefined ? Boolean(r.is_encrypted) : true
    }))

  return {
    id: row.id,
    name: row.name,
    age: row.age || 25,
    gender: row.gender || 'Other',
    bloodGroup: row.blood_group || 'O+',
    organDonor: Boolean(row.organ_donor),
    email: row.email || '',
    phone: row.phone || '',
    criticalAllergies: row.critical_allergies || [],
    chronicConditions: row.chronic_conditions || [],
    currentMedications: row.current_medications || [],
    emergencyContacts: matchedContacts,
    medicalRecords: matchedRecords,
    accessLogs: matchedLogs
  }
}

export async function syncPatientToSupabase(patient: any) {
  if (!isSupabaseConfigured()) return null
  try {
    const payload: Record<string, any> = {
      id: patient.id
    }
    if (patient.name !== undefined) payload.name = patient.name
    if (patient.age !== undefined) payload.age = patient.age
    if (patient.gender !== undefined) payload.gender = patient.gender
    if (patient.bloodGroup !== undefined) payload.blood_group = patient.bloodGroup
    if (patient.organDonor !== undefined) payload.organ_donor = patient.organDonor
    if (patient.email !== undefined) payload.email = patient.email || ''
    if (patient.phone !== undefined) payload.phone = patient.phone || ''
    if (patient.criticalAllergies !== undefined) payload.critical_allergies = patient.criticalAllergies || []
    if (patient.chronicConditions !== undefined) payload.chronic_conditions = patient.chronicConditions || []
    if (patient.currentMedications !== undefined) payload.current_medications = patient.currentMedications || []

    const { data, error } = await supabase.from('patients').upsert(payload)
    if (error) {
      console.warn('Supabase patient upsert notice:', error.message)
      return null
    }

    // Best-effort sync of emergency contacts if provided
    if (Array.isArray(patient.emergencyContacts) && patient.emergencyContacts.length > 0) {
      try {
        await supabase.from('emergency_contacts').delete().eq('patient_id', patient.id)
        await supabase.from('emergency_contacts').insert(
          patient.emergencyContacts.map((c: any, idx: number) => ({
            id: c.id || `ec-${patient.id}-${Date.now()}-${idx}`,
            patient_id: patient.id,
            name: c.name || 'Guardian',
            relationship: c.relationship || 'Family',
            phone: c.phone || '',
            email: c.email || '',
            is_primary: Boolean(c.isPrimary)
          }))
        )
      } catch (_ecErr) {}
    }

    return data
  } catch (err) {
    console.warn('Supabase sync skipped (offline or network error):', err)
    return null
  }
}

export async function syncMedicalRecordToSupabase(patientId: string, record: any) {
  if (!isSupabaseConfigured()) return null
  try {
    const { data, error } = await supabase.from('medical_records').upsert({
      id: record.id,
      patient_id: patientId,
      title: record.title,
      category: record.category || 'PRESCRIPTION',
      date: record.date || new Date().toISOString().split('T')[0],
      doctor_name: record.doctorName || 'Attending Physician',
      hospital_name: record.hospitalName || 'Hospital',
      notes: record.notes || '',
      file_url: record.fileUrl || null,
      is_encrypted: record.isEncrypted !== undefined ? Boolean(record.isEncrypted) : true
    })
    if (error) {
      console.warn('Supabase medical record upsert notice:', error.message)
      return null
    }
    return data
  } catch (err) {
    console.warn('Supabase medical record sync skipped:', err)
    return null
  }
}

export async function syncAuditLogToSupabase(log: any) {
  if (!isSupabaseConfigured()) return null
  try {
    const { data, error } = await supabase.from('access_logs').insert({
      patient_id: log.patientId,
      doctor_name: log.doctorName,
      doctor_license: log.doctorLicense,
      hospital_name: log.hospitalName,
      timestamp: log.timestamp || new Date().toISOString(),
      purpose: log.purpose,
      verification_method: log.verificationMethod,
      status: log.status
    })
    if (error) {
      console.warn('Supabase log insert notice:', error.message)
      return null
    }
    return data
  } catch (err) {
    console.warn('Supabase log sync skipped:', err)
    return null
  }
}

export async function fetchSupabaseAuditLogs(patientId: string) {
  if (!isSupabaseConfigured()) return []
  try {
    const { data, error } = await supabase
      .from('access_logs')
      .select('*')
      .eq('patient_id', patientId)
      .order('timestamp', { ascending: false })
    if (error) return []
    return data || []
  } catch (_e) {
    return []
  }
}

export async function fetchSupabasePatients(): Promise<any[] | null> {
  if (!isSupabaseConfigured()) return null
  try {
    const [{ data, error }, contactsRes, logsRes, recordsRes] = await Promise.all([
      supabase.from('patients').select('*').order('created_at', { ascending: false }),
      supabase.from('emergency_contacts').select('*'),
      supabase.from('access_logs').select('*').order('timestamp', { ascending: false }),
      supabase.from('medical_records').select('*').order('date', { ascending: false })
    ])
    if (error || !data || data.length === 0) return null
    const allContacts = contactsRes?.data || []
    const allLogs = logsRes?.data || []
    const allRecords = recordsRes?.data || []
    return data.map((row: any) => mapCloudPatientRow(row, allContacts, allLogs, allRecords))
  } catch (_e) {
    return null
  }
}

export async function findSupabasePatientByEmail(email: string): Promise<any | null> {
  if (!isSupabaseConfigured() || !email.trim()) return null
  try {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .ilike('email', email.trim())
      .order('created_at', { ascending: false })
      .limit(1)
    if (error || !data || data.length === 0) return null
    const row = data[0]
    const [contactsRes, logsRes, recordsRes] = await Promise.all([
      supabase.from('emergency_contacts').select('*').eq('patient_id', row.id),
      supabase.from('access_logs').select('*').eq('patient_id', row.id).order('timestamp', { ascending: false }),
      supabase.from('medical_records').select('*').eq('patient_id', row.id).order('date', { ascending: false })
    ])
    return mapCloudPatientRow(row, contactsRes?.data || [], logsRes?.data || [], recordsRes?.data || [])
  } catch (_e) {
    return null
  }
}

/**
 * Real-time channel listener for cloud PostgreSQL changes.
 * Listens for inserts in `access_logs`, `patients`, `dispatch_beacons`, and `medical_records`.
 */
export function subscribeToSupabaseRealtime(
  onAccessLogInsert?: (log: any) => void,
  onPatientUpdate?: (patient: any) => void,
  onBeaconInsert?: (beacon: any) => void,
  onMedicalRecordInsert?: (record: any) => void
) {
  if (!isSupabaseConfigured()) return () => {}

  try {
    const channel = supabase
      .channel('resqvault-realtime-events')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'access_logs' },
        payload => {
          console.log('[Supabase Realtime] New access log:', payload.new)
          onAccessLogInsert?.(payload.new)
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'patients' },
        payload => {
          console.log('[Supabase Realtime] Patient record updated:', payload.new)
          onPatientUpdate?.(payload.new)
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'dispatch_beacons' },
        payload => {
          console.log('[Supabase Realtime] New dispatch beacon:', payload.new)
          onBeaconInsert?.(payload.new)
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'medical_records' },
        payload => {
          console.log('[Supabase Realtime] New medical record:', payload.new)
          onMedicalRecordInsert?.(payload.new)
        }
      )
      .subscribe(status => {
        console.log('[Supabase Realtime Channel Status]:', status)
      })

    return () => {
      supabase.removeChannel(channel)
    }
  } catch (err) {
    console.warn('[Supabase Realtime Initialization Notice]:', err)
    return () => {}
  }
}

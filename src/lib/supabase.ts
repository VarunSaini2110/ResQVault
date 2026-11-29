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
export async function syncPatientToSupabase(patient: any) {
  if (!isSupabaseConfigured()) return null
  try {
    const { data, error } = await supabase.from('patients').upsert({
      id: patient.id,
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      blood_group: patient.bloodGroup,
      organ_donor: patient.organDonor,
      email: patient.email || '',
      phone: patient.phone || '',
      critical_allergies: patient.criticalAllergies || [],
      chronic_conditions: patient.chronicConditions || [],
      current_medications: patient.currentMedications || []
    })
    if (error) {
      console.warn('Supabase patient upsert notice:', error.message)
      return null
    }
    return data
  } catch (err) {
    console.warn('Supabase sync skipped (offline or network error):', err)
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
    const { data, error } = await supabase.from('patients').select('*')
    if (error || !data || data.length === 0) return null
    return data.map((row: any) => ({
      id: row.id,
      name: row.name,
      age: row.age,
      gender: row.gender,
      bloodGroup: row.blood_group,
      organDonor: Boolean(row.organ_donor),
      email: row.email || '',
      phone: row.phone || '',
      criticalAllergies: row.critical_allergies || [],
      chronicConditions: row.chronic_conditions || [],
      currentMedications: row.current_medications || []
    }))
  } catch (_e) {
    return null
  }
}

/**
 * Real-time channel listener for cloud PostgreSQL changes.
 * Listens for inserts in `access_logs`, `patients`, and `dispatch_beacons`.
 */
export function subscribeToSupabaseRealtime(
  onAccessLogInsert?: (log: any) => void,
  onPatientUpdate?: (patient: any) => void,
  onBeaconInsert?: (beacon: any) => void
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

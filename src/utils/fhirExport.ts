import type { PatientProfile } from '../types'

/**
 * Exports a patient's emergency and clinical record in HL7 FHIR R4 compliant JSON format.
 * Aligned with Ayushman Bharat Digital Mission (ABDM) and National Health Authority standards.
 */
export function generateFhirBundle(patient: PatientProfile): object {
  const abhaId =
    patient.id === 'RQV-8821'
      ? '91-8821-4910-3329'
      : patient.id === 'RQV-4102'
      ? '91-4102-7714-9021'
      : '91-7719-2234-8891'

  const bundle = {
    resourceType: 'Bundle',
    id: `resqvault-bundle-${patient.id.toLowerCase()}`,
    type: 'document',
    timestamp: new Date().toISOString(),
    meta: {
      profile: ['https://nrces.in/ndhm/fhir/r4/StructureDefinition/EmergencyRecordBundle'],
      versionId: '2.0',
      lastUpdated: new Date().toISOString()
    },
    identifier: {
      system: 'https://resqvault.health/records',
      value: `REC-${patient.id}-${Date.now()}`
    },
    entry: [
      // 1. Patient Demographics Resource
      {
        fullUrl: `urn:uuid:patient-${patient.id}`,
        resource: {
          resourceType: 'Patient',
          id: patient.id,
          identifier: [
            {
              system: 'https://healthid.ndhm.gov.in',
              type: { coding: [{ code: 'ABHA', display: 'Ayushman Bharat Health Account' }] },
              value: abhaId
            },
            {
              system: 'https://resqvault.health/ids',
              type: { coding: [{ code: 'MR', display: 'Medical Record Number' }] },
              value: patient.id
            }
          ],
          name: [{ use: 'official', text: patient.name }],
          gender: patient.gender.toLowerCase(),
          telecom: [
            { system: 'phone', value: patient.phone, use: 'mobile' },
            { system: 'email', value: patient.email, use: 'home' }
          ],
          extension: [
            {
              url: 'https://resqvault.health/fhir/StructureDefinition/blood-group',
              valueString: patient.bloodGroup
            },
            {
              url: 'https://resqvault.health/fhir/StructureDefinition/organ-donor-status',
              valueBoolean: patient.organDonor
            }
          ],
          contact: patient.emergencyContacts.map(c => ({
            relationship: [{ text: c.relationship }],
            name: { text: c.name },
            telecom: [
              { system: 'phone', value: c.phone },
              { system: 'email', value: c.email }
            ]
          }))
        }
      },

      // 2. Critical Allergies Resources
      ...patient.criticalAllergies.map((allergy, index) => ({
        fullUrl: `urn:uuid:allergy-${patient.id}-${index}`,
        resource: {
          resourceType: 'AllergyIntolerance',
          id: `allergy-${index + 1}`,
          clinicalStatus: {
            coding: [{ system: 'http://terminology.hl7.org/CodeSystem/allergyintolerance-clinical', code: 'active' }]
          },
          verificationStatus: {
            coding: [{ system: 'http://terminology.hl7.org/CodeSystem/allergyintolerance-verification', code: 'confirmed' }]
          },
          type: 'allergy',
          category: ['medication'],
          criticality: 'high',
          patient: { reference: `urn:uuid:patient-${patient.id}`, display: patient.name },
          code: { text: allergy }
        }
      })),

      // 3. Chronic Conditions
      ...patient.chronicConditions.map((condition, index) => ({
        fullUrl: `urn:uuid:condition-${patient.id}-${index}`,
        resource: {
          resourceType: 'Condition',
          id: `condition-${index + 1}`,
          clinicalStatus: {
            coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-clinical', code: 'active' }]
          },
          verificationStatus: {
            coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-ver-status', code: 'confirmed' }]
          },
          subject: { reference: `urn:uuid:patient-${patient.id}`, display: patient.name },
          code: { text: condition }
        }
      })),

      // 4. Clinical Documents and Diagnostic Scans
      ...patient.medicalRecords.map((record, index) => ({
        fullUrl: `urn:uuid:docref-${record.id || index}`,
        resource: {
          resourceType: 'DocumentReference',
          id: record.id,
          status: 'current',
          type: { text: record.title },
          category: [{ text: record.category }],
          subject: { reference: `urn:uuid:patient-${patient.id}` },
          date: record.date,
          author: [{ display: `${record.doctorName} (${record.hospitalName})` }],
          description: record.notes,
          securityLabel: [
            {
              coding: [
                {
                  system: 'http://terminology.hl7.org/CodeSystem/v3-Confidentiality',
                  code: record.isEncrypted ? 'R' : 'N',
                  display: record.isEncrypted ? 'Restricted / OTP Decrypted' : 'Normal'
                }
              ]
            }
          ]
        }
      })),

      // 5. Audit Events (Access Logs)
      ...patient.accessLogs.map((log, index) => ({
        fullUrl: `urn:uuid:audit-${log.id || index}`,
        resource: {
          resourceType: 'AuditEvent',
          id: log.id,
          type: {
            system: 'http://terminology.hl7.org/CodeSystem/audit-event-type',
            code: 'rest',
            display: 'RESTful Operation'
          },
          action: 'R',
          recorded: log.timestamp,
          outcome: log.status === 'EXPIRED' ? '4' : '0',
          agent: [
            {
              role: [{ text: log.purpose }],
              who: { identifier: { value: log.doctorLicense }, display: log.doctorName },
              requestor: true
            }
          ],
          entity: [
            {
              what: { reference: `urn:uuid:patient-${patient.id}`, display: patient.name },
              description: `Verification: ${log.verificationMethod} at ${log.hospitalName}`
            }
          ]
        }
      }))
    ]
  }

  return bundle
}

/**
 * Triggers a browser download of the patient's FHIR JSON bundle.
 */
export function downloadFhirBundle(patient: PatientProfile): void {
  const bundle = generateFhirBundle(patient)
  const jsonString = JSON.stringify(bundle, null, 2)
  const blob = new Blob([jsonString], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `resqvault-fhir-bundle-${patient.id}.json`
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

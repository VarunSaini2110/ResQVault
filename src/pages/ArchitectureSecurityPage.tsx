import { useState } from 'react'
import {
  ShieldCheck,
  Lock,
  Unlock,
  KeyRound,
  FileCheck,
  Zap,
  Server,
  Smartphone,
  Activity,
  ShieldAlert,
  Stethoscope,
  CreditCard,
  Radio,
  CheckCircle2,
  XCircle
} from 'lucide-react'

export default function ArchitectureSecurityPage() {
  const [activeStep, setActiveStep] = useState(1)

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 p-4 sm:p-6 md:p-8 space-y-12">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Page Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <ShieldCheck size={14} className="text-indigo-400" />
            <span>Dual-Tier Cryptographic Architecture & Regulatory Specifications</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Security, Consent & <br />
            <span className="resq-gradient-indigo">Cryptographic Vault Architecture</span>
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed font-normal">
            How ResQVault achieves sub-2-second zero-login roadside triage while enforcing strict patient data sovereignty through two-factor OTP handshakes.
          </p>
        </div>

        {/* Interactive Handshake Flow Simulation */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Activity size={18} className="text-indigo-400" /> Interactive Cryptographic Access Handshake
              </h2>
              <p className="text-xs text-slate-400">
                Click through the 4 stages to understand how patient data is partitioned and protected.
              </p>
            </div>

            {/* Step Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 p-1 rounded-2xl">
              {[1, 2, 3, 4].map(s => (
                <button
                  key={s}
                  onClick={() => setActiveStep(s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeStep === s
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Stage {s}
                </button>
              ))}
            </div>
          </div>

          {/* Handshake Stage Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-4">
              {activeStep === 1 && (
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider">
                    <Zap size={14} /> Stage 1: Roadside Physical QR Scan (Tier 1)
                  </div>
                  <h3 className="text-xl font-bold text-white">Zero-Auth Public Triage Resolution</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    First responder camera scans the physical QR card. The lightweight client routes directly to <code>/emergency/:patientId</code>. The browser validates zero passwords, rendering Blood Group and lethal drug allergies immediately in under 2 seconds.
                  </p>
                  <div className="p-3.5 rounded-2xl bg-red-950/30 border border-red-500/30 text-xs text-red-200">
                    🔐 <strong>Security Boundary:</strong> Only vital triage markers are accessible. Sensitive surgical reports and diagnostic imaging remain cryptographically sealed.
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                    <Server size={14} /> Stage 2: HTML5 Geolocation Event Dispatch
                  </div>
                  <h3 className="text-xl font-bold text-white">Automated Guardian Incident Beacon</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Upon QR render, the first responder's browser executes <code>navigator.geolocation.getCurrentPosition()</code>. The latitude/longitude coordinates are packaged into an immutable audit event and simulated SMS/Email notifications are dispatched to primary family guardians.
                  </p>
                  <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200">
                    📍 <strong>Audit Ledger:</strong> Scan timestamp, paramedic license ID, and GPS coordinates are recorded into the patient's immutable access log.
                  </div>
                </div>
              )}

              {activeStep === 3 && (
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                    <KeyRound size={14} /> Stage 3: Hospital Physician RBAC Verification (Tier 2)
                  </div>
                  <h3 className="text-xl font-bold text-white">Medical Council of India Credential Verification</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    When the patient arrives at the trauma ward, attending physicians access <code>/doctor</code>. Access requires role verification against national medical registries (MCI-2018-8842). An unverified user cannot query clinical records.
                  </p>
                  <div className="p-3.5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 text-xs text-indigo-200">
                    🩺 <strong>Role Enforcement:</strong> Role-Based Access Control validates physician identity before enabling consent OTP generation.
                  </div>
                </div>
              )}

              {activeStep === 4 && (
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    <Unlock size={14} /> Stage 4: Patient Two-Factor Consent & AES-256 Decryption
                  </div>
                  <h3 className="text-xl font-bold text-white">Ephemeral Clinical Vault Unlock</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Doctor clicks "Request Patient Consent OTP". An ephemeral 8-digit code is dispatched to the patient's phone/email. Upon entering the correct OTP, an ephemeral session token unlocks historical surgical reports, CT scans, and past prescriptions for exactly 15 minutes.
                  </p>
                  <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200">
                    ⏱️ <strong>Auto-Revocation:</strong> When the 15-minute countdown elapses, the decryption token expires and patient records re-seal automatically.
                  </div>
                </div>
              )}
            </div>

            {/* Visual State Diagram Box */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center bg-slate-900 border border-slate-800 text-indigo-400 shadow-xl">
                {activeStep === 1 && <Smartphone size={28} className="text-red-400" />}
                {activeStep === 2 && <Zap size={28} className="text-amber-400" />}
                {activeStep === 3 && <Lock size={28} className="text-indigo-400" />}
                {activeStep === 4 && <Unlock size={28} className="text-emerald-400" />}
              </div>
              <span className="text-xs font-mono font-bold text-slate-400 block uppercase">
                Active Protocol Phase {activeStep} / 4
              </span>
              <p className="text-[11px] text-slate-500 font-mono">
                {activeStep === 1 && 'STATUS: ZERO-LOGIN EDGE TRIAGE ACTIVE'}
                {activeStep === 2 && 'STATUS: GPS COORDINATES DISPATCHED'}
                {activeStep === 3 && 'STATUS: MCI DOCTOR LICENSE VERIFIED'}
                {activeStep === 4 && 'STATUS: 15-MIN CONSENT SESSION ACTIVE'}
              </p>
            </div>
          </div>
        </div>

        {/* Regulatory & Standards Compliance Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3 shadow-xl">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <FileCheck size={20} />
            </div>
            <h3 className="text-base font-bold text-white">ABDM & FHIR Alignment</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Designed around the Ayushman Bharat Digital Mission (ABDM) standards, mapping emergency patient identifiers to standardized health schemas.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3 shadow-xl">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck size={20} />
            </div>
            <h3 className="text-base font-bold text-white">Patient Data Sovereignty</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hospital doctors never have unrestricted backdoor access. Every clinical query requires patient consent verification and generates an immutable audit record.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3 shadow-xl">
            <div className="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
              <Zap size={20} />
            </div>
            <h3 className="text-base font-bold text-white">Zero App Dependency</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Eliminates the single biggest failure point of healthtech apps: requiring first responders to install proprietary software on the road. Works natively in any web browser.
            </p>
          </div>
        </div>

        {/* Complete Role-Based Access Control (RBAC) Permissions Matrix Table */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-indigo-400">
              <Lock size={14} /> Security Specifications & Privilege Model
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
              Role-Based Access Control (RBAC) Permissions Matrix
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl mt-1">
              Exact mapping of authentication requirements, data visibility boundaries, and write privileges for each user role in the ResQVault ecosystem.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <th className="py-3 px-4">User Role & Layer</th>
                  <th className="py-3 px-4">Authentication Method</th>
                  <th className="py-3 px-4">What They Can See (Allowed)</th>
                  <th className="py-3 px-4">What Is Blocked (Protected)</th>
                  <th className="py-3 px-4">Write / Action Privileges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {/* Role 1: Paramedic */}
                <tr className="hover:bg-slate-950/40">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-red-600/20 text-red-400 border border-red-500/30 flex items-center justify-center flex-shrink-0">
                        <ShieldAlert size={14} />
                      </div>
                      <div>
                        <div className="font-bold text-white">First Responder / Paramedic</div>
                        <div className="text-[10px] text-red-400 font-mono">Tier 1 • Public Layer</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-mono text-emerald-400 font-bold">
                    ZERO LOGIN
                    <div className="text-[10px] text-slate-500 font-normal">Physical QR optical scan</div>
                  </td>
                  <td className="py-4 px-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Blood Group (O+, B-, AB+)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Lethal Drug Allergies</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>1-Tap Primary ICE Contact Call</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Organ Donor Status</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-red-400">
                      <XCircle size={13} className="flex-shrink-0" />
                      <span>Diagnostic Scans & Radiography</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-red-400">
                      <XCircle size={13} className="flex-shrink-0" />
                      <span>Surgical Notes & Doctor Notes</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-red-400">
                      <XCircle size={13} className="flex-shrink-0" />
                      <span>Complete Lab Test Reports</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-slate-300">
                    <div>• Broadcast automated GPS incident pin</div>
                    <div>• Trigger Web Speech voice readout</div>
                    <div>• Share case via SMS / WhatsApp</div>
                  </td>
                </tr>

                {/* Role 2: Doctor */}
                <tr className="hover:bg-slate-950/40">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
                        <Stethoscope size={14} />
                      </div>
                      <div>
                        <div className="font-bold text-white">Verified Physician / Surgeon</div>
                        <div className="text-[10px] text-indigo-400 font-mono">Tier 2 • Clinical RBAC</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-mono text-indigo-300 font-bold">
                    MCI Registration #
                    <div className="text-[10px] text-amber-400 font-bold">+ 2FA Patient OTP (for Tier 2)</div>
                  </td>
                  <td className="py-4 px-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Full Surgical History & Lab Reports</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>X-Ray / CT Radiology Scan Viewer</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>CDSS Drug-Allergy Interaction Engine</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Glasgow Coma Scale Calculator</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-red-400">
                      <XCircle size={13} className="flex-shrink-0" />
                      <span>Unrestricted permanent access (15m auto-expire)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-red-400">
                      <XCircle size={13} className="flex-shrink-0" />
                      <span>Cannot alter patient blood group</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-red-400">
                      <XCircle size={13} className="flex-shrink-0" />
                      <span>Cannot delete access audit trails</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-slate-300">
                    <div>• Prescribe medications (CDSS screened)</div>
                    <div>• Write clinical assessment notes</div>
                    <div>• Add verified medical records</div>
                  </td>
                </tr>

                {/* Role 3: Patient */}
                <tr className="hover:bg-slate-950/40">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                        <CreditCard size={14} />
                      </div>
                      <div>
                        <div className="font-bold text-white">Patient (Vault Owner)</div>
                        <div className="text-[10px] text-emerald-400 font-mono">Sovereign Data Owner</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-mono text-emerald-300 font-bold">
                    Registered Email
                    <div className="text-[10px] text-slate-500 font-normal">+ 8-Digit Email OTP</div>
                  </td>
                  <td className="py-4 px-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Generate HD Wallet Card & Decal PNG</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Longitudinal Vitals Trends (Recharts)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Full Access Security Audit Ledger</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Export ABDM / FHIR R4 JSON Bundle</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-red-400">
                      <XCircle size={13} className="flex-shrink-0" />
                      <span>Cannot modify official doctor clinical notes</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-red-400">
                      <XCircle size={13} className="flex-shrink-0" />
                      <span>Cannot alter hospital-signed surgery summaries</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-slate-300">
                    <div>• Manage ICE emergency contacts</div>
                    <div>• Upload personal lab test reports</div>
                    <div>• Update allergies & organ donor pledge</div>
                    <div>• Trigger test guardian SOS beacon</div>
                  </td>
                </tr>

                {/* Role 4: Automated Telemetry & Audit */}
                <tr className="hover:bg-slate-950/40">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-600/20 text-amber-400 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
                        <Radio size={14} />
                      </div>
                      <div>
                        <div className="font-bold text-white">Emergency Telemetry Engine</div>
                        <div className="text-[10px] text-amber-400 font-mono">Automated GPS &amp; Audit</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-mono text-amber-300 font-bold">
                    Triggered on QR Scan
                    <div className="text-[10px] text-slate-500 font-normal">Browser GPS + IP Fallback</div>
                  </td>
                  <td className="py-4 px-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Scanner Live GPS Coordinates &amp; City Name</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>Primary Guardian Contact for WhatsApp SOS</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <CheckCircle2 size={13} className="text-emerald-400 flex-shrink-0" />
                      <span>15-Min Deduplicated Scan Timestamp</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-red-400">
                      <XCircle size={13} className="flex-shrink-0" />
                      <span>Private historical medical archives</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-red-400">
                      <XCircle size={13} className="flex-shrink-0" />
                      <span>Cannot overwrite patient home profile</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-slate-300">
                    <div>• Generate 1-Tap WhatsApp SOS Maps pin</div>
                    <div>• Log GPS scan event to Supabase audit table</div>
                    <div>• Notify patient dashboard via Realtime sync</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

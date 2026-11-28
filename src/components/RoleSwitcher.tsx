import React, { useState, useRef, useEffect } from 'react'
import {
  Stethoscope,
  ShieldAlert,
  UserCheck,
  Radio,
  ChevronDown,
  Check,
  Shield
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { UserRole } from '../types'
import { useNavigate } from 'react-router-dom'

interface RoleOption {
  role: UserRole
  name: string
  title: string
  identifier: string
  organization: string
  icon: React.ReactNode
  color: string
  badgeBg: string
  landingRoute: string
}

export const RoleSwitcher: React.FC = () => {
  const { currentRole, switchUserRole, patient } = useApp()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const roles: RoleOption[] = [
    {
      role: 'FIRST_RESPONDER_PARAMEDIC',
      name: 'Paramedic Team 108',
      title: 'First Responder / EMT',
      identifier: 'PB-EMT-4410',
      organization: 'CATS Trauma Rescue 108',
      icon: <ShieldAlert size={14} className="text-red-400" />,
      color: 'border-red-500/50 text-red-300',
      badgeBg: 'bg-red-950/60',
      landingRoute: `/emergency/${patient.id}`
    },
    {
      role: 'TRAUMA_DOCTOR',
      name: 'Dr. Sameer Gupta',
      title: 'Hospital Trauma Surgeon',
      identifier: 'MCI-2018-8842',
      organization: 'AIIMS Trauma Center',
      icon: <Stethoscope size={14} className="text-sky-400" />,
      color: 'border-sky-500/50 text-sky-300',
      badgeBg: 'bg-sky-950/60',
      landingRoute: '/doctor'
    },
    {
      role: 'CIVILIAN_PATIENT',
      name: 'Varun Saini',
      title: 'Citizen Patient',
      identifier: 'ABHA-91-8821',
      organization: 'National Health Authority (ABDM)',
      icon: <UserCheck size={14} className="text-emerald-400" />,
      color: 'border-emerald-500/50 text-emerald-300',
      badgeBg: 'bg-emerald-950/60',
      landingRoute: '/dashboard'
    },
    {
      role: 'AMBULANCE_DISPATCHER',
      name: 'State Highway Dispatch',
      title: '108 Command Dispatcher',
      identifier: 'PB-DSP-0108',
      organization: 'State Highway Emergency Command',
      icon: <Radio size={14} className="text-amber-400" />,
      color: 'border-amber-500/50 text-amber-300',
      badgeBg: 'bg-amber-950/60',
      landingRoute: '/dispatch'
    }
  ]

  const active = roles.find(r => r.role === currentRole) || roles[0]

  const handleSelectRole = (roleOption: RoleOption) => {
    switchUserRole(roleOption.role)
    setIsOpen(false)
    navigate(roleOption.landingRoute)
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Active Role Pill */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${active.badgeBg} ${active.color} hover:brightness-110 shadow-sm`}
        title="Switch Active RBAC User Role (Paramedic, Doctor, Patient, Dispatcher)"
      >
        <span className="flex-shrink-0">{active.icon}</span>
        <span className="hidden sm:inline font-bold tracking-tight">{active.title}</span>
        <span className="text-[10px] font-mono opacity-70 hidden lg:inline">({active.identifier})</span>
        <ChevronDown size={12} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          <div className="p-3 border-b border-slate-800/80 bg-slate-900/60 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider">
              <Shield size={13} className="text-red-400" />
              <span>RBAC Identity Selector</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 px-1.5 py-0.5 rounded bg-slate-800">
              4 Roles
            </span>
          </div>

          <div className="p-1.5 space-y-1">
            {roles.map(r => {
              const isCurrent = r.role === currentRole
              return (
                <button
                  key={r.role}
                  onClick={() => handleSelectRole(r)}
                  className={`w-full text-left p-2.5 rounded-xl text-xs transition flex items-center justify-between gap-3 ${
                    isCurrent
                      ? `${r.badgeBg} border ${r.color}`
                      : 'hover:bg-slate-900 text-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 p-1 rounded-lg bg-slate-900 border border-slate-800">
                      {r.icon}
                    </div>
                    <div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <span>{r.title}</span>
                        {isCurrent && (
                          <span className="text-[9px] font-mono px-1 rounded bg-slate-800 text-slate-300">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {r.name} • <span className="font-mono text-[10px] text-slate-300">{r.identifier}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 truncate max-w-[200px]">
                        {r.organization}
                      </div>
                    </div>
                  </div>
                  {isCurrent && <Check size={15} className="text-emerald-400 flex-shrink-0" />}
                </button>
              )
            })}
          </div>

          <div className="p-2 border-t border-slate-800 bg-slate-950 text-center text-[10px] text-slate-500 font-mono">
            India DPDP Act 2023 • Cryptographic Consent Protocol
          </div>
        </div>
      )}
    </div>
  )
}

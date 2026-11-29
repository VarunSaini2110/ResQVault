import React, { useState, useRef, useEffect } from 'react'
import {
  Bell,
  CheckCheck,
  ShieldAlert,
  Key,
  Radio,
  CloudCheck,
  Trash2,
  ExternalLink,
  MapPin,
  Smartphone
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Link } from 'react-router-dom'

export const NotificationCenter: React.FC = () => {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    clearAllNotifications,
    addNotification,
    patient
  } = useApp()

  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown on outside click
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

  const getIcon = (type: string) => {
    switch (type) {
      case 'EMERGENCY_SCAN':
        return <ShieldAlert size={15} className="text-red-400" />
      case 'OTP_CONSENT':
        return <Key size={15} className="text-sky-400" />
      case 'DISPATCH_ALERT':
        return <Radio size={15} className="text-amber-400" />
      case 'CLOUD_SYNC':
      default:
        return <CloudCheck size={15} className="text-emerald-400" />
    }
  }

  const handleSimulateScan = () => {
    const lat = (30.7046 + (Math.random() - 0.5) * 0.05).toFixed(4)
    const lng = (76.7179 + (Math.random() - 0.5) * 0.05).toFixed(4)
    addNotification({
      type: 'EMERGENCY_SCAN',
      title: '🚨 Roadside QR Scan Triggered',
      message: `Emergency QR for ${patient.name} (${patient.id}) scanned at highway mile 14 (${lat}° N, ${lng}° E). Automated SMS/Email beacon dispatched to guardians.`,
      patientId: patient.id,
      meta: {
        coordinates: { lat: Number(lat), lng: Number(lng) },
        phone: patient.emergencyContacts[0]?.phone || '+91 98765 43210'
      }
    })
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        title="Real-Time Emergency Alerts & Incident Receipts"
        className="relative p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors"
      >
        <Bell size={15} />
        {unreadNotificationsCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-red-600 text-[9px] font-bold text-white shadow-lg shadow-red-600/50 animate-pulse">
            {unreadNotificationsCount}
          </span>
        )}
      </button>

      {/* Flyout Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-sm sm:w-96 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-3.5 border-b border-slate-800/80 bg-slate-900/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Emergency Alerts & Telemetry
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleSimulateScan}
                title="Simulate incoming roadside scan"
                className="text-[10px] px-2 py-0.5 rounded bg-red-950/70 text-red-300 border border-red-800/60 hover:bg-red-900 font-semibold transition"
              >
                + Ping
              </button>
              {notifications.length > 0 && (
                <button
                  onClick={clearAllNotifications}
                  title="Clear all alerts"
                  className="p-1 text-slate-400 hover:text-slate-200 transition"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/50">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                <Bell size={24} className="mx-auto text-slate-700 mb-2" />
                No active emergency notifications
              </div>
            ) : (
              notifications.map(notif => (
                <div
                  key={notif.id}
                  onClick={() => markNotificationAsRead(notif.id)}
                  className={`p-3 text-xs transition cursor-pointer hover:bg-slate-900/50 ${
                    !notif.read ? 'bg-slate-900/30' : 'opacity-70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-white">
                      {getIcon(notif.type)}
                      <span className="truncate">{notif.title}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 flex-shrink-0">
                      {notif.timestamp}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    {notif.message}
                  </p>

                  {/* Metadata Chips */}
                  {notif.meta && (
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-mono">
                      {notif.meta.coordinates && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-sky-400">
                          <MapPin size={10} />
                          {notif.meta.coordinates.lat}, {notif.meta.coordinates.lng}
                        </span>
                      )}
                      {notif.meta.phone && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-emerald-400">
                          <Smartphone size={10} />
                          SMS Dispatched
                        </span>
                      )}
                      {notif.meta.otpCode && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-800 text-amber-300 font-bold">
                          OTP: {notif.meta.otpCode}
                        </span>
                      )}
                    </div>
                  )}

                  {notif.patientId && (
                    <div className="mt-2 flex items-center justify-between pt-1 border-t border-slate-800/40 text-[10px]">
                      <Link
                        to={`/emergency/${notif.patientId}`}
                        onClick={() => setIsOpen(false)}
                        className="text-red-400 hover:underline inline-flex items-center gap-0.5 font-semibold"
                      >
                        View Emergency Record <ExternalLink size={9} />
                      </Link>
                      {!notif.read && (
                        <span className="text-slate-500 flex items-center gap-0.5">
                          <CheckCheck size={11} className="text-sky-400" /> Click to read
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer Receipt Summary */}
          <div className="p-2.5 bg-slate-950 border-t border-slate-800 text-center text-[10px] text-slate-500 font-mono">
            Simulated Emergency Telemetry Grid • DPDP Act 2023 Compliant
          </div>
        </div>
      )}
    </div>
  )
}

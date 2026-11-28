import React, { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { ShieldAlert, Key, Radio, CloudCheck, X, ExternalLink } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { SystemNotification } from '../types'

export const ToastNotification: React.FC = () => {
  const { notifications, markNotificationAsRead } = useApp()
  const [activeToast, setActiveToast] = useState<SystemNotification | null>(null)
  const location = useLocation()

  // Trigger toast whenever a new unread notification arrives
  useEffect(() => {
    if (notifications.length > 0) {
      const newest = notifications[0]
      if (!newest.read) {
        setActiveToast(newest)
        const timer = setTimeout(() => {
          setActiveToast(null)
        }, 7000)
        return () => clearTimeout(timer)
      }
    }
  }, [notifications])

  if (!activeToast) return null

  // Suppress emergency scan toast if the user is ALREADY actively viewing the emergency card
  if (location.pathname.startsWith('/emergency') && activeToast.type === 'EMERGENCY_SCAN') {
    return null
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'EMERGENCY_SCAN':
        return (
          <div className="w-8 h-8 rounded-lg bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 flex-shrink-0 animate-pulse">
            <ShieldAlert size={18} />
          </div>
        )
      case 'OTP_CONSENT':
        return (
          <div className="w-8 h-8 rounded-lg bg-sky-600/20 border border-sky-500/40 flex items-center justify-center text-sky-400 flex-shrink-0">
            <Key size={18} />
          </div>
        )
      case 'DISPATCH_ALERT':
        return (
          <div className="w-8 h-8 rounded-lg bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0">
            <Radio size={18} />
          </div>
        )
      case 'CLOUD_SYNC':
      default:
        return (
          <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 flex-shrink-0">
            <CloudCheck size={18} />
          </div>
        )
    }
  }

  const handleDismiss = () => {
    if (activeToast) {
      markNotificationAsRead(activeToast.id)
    }
    setActiveToast(null)
  }

  return (
    <div className="fixed top-18 right-4 z-50 max-w-sm w-full animate-in slide-in-from-top-4 fade-in duration-300">
      <div className="bg-slate-950/95 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 shadow-2xl shadow-black/80 flex items-start gap-3 relative overflow-hidden">
        {/* Glowing top line */}
        <div
          className={`absolute top-0 left-0 right-0 h-1 ${
            activeToast.type === 'EMERGENCY_SCAN'
              ? 'bg-red-600'
              : activeToast.type === 'OTP_CONSENT'
              ? 'bg-sky-500'
              : activeToast.type === 'DISPATCH_ALERT'
              ? 'bg-amber-500'
              : 'bg-emerald-500'
          }`}
        />

        {getIcon(activeToast.type)}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <h4 className="text-xs font-bold text-white tracking-tight truncate">
              {activeToast.title}
            </h4>
            <span className="text-[10px] font-mono text-slate-500 flex-shrink-0">
              {activeToast.timestamp}
            </span>
          </div>

          <p className="text-[11px] text-slate-300 mt-1 leading-snug line-clamp-2">
            {activeToast.message}
          </p>

          {activeToast.meta?.coordinates && (
            <div className="mt-2 text-[10px] font-mono text-sky-400 flex items-center gap-1">
              <span>📍 Lat: {activeToast.meta.coordinates.lat}° N</span>
              <span>• Lng: {activeToast.meta.coordinates.lng}° E</span>
            </div>
          )}

          {activeToast.patientId && (
            <div className="mt-2 flex items-center gap-2">
              <Link
                to={`/emergency/${activeToast.patientId}`}
                onClick={handleDismiss}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-400 hover:text-red-300 hover:underline"
              >
                View Emergency Card <ExternalLink size={9} />
              </Link>
            </div>
          )}
        </div>

        <button
          onClick={handleDismiss}
          className="text-slate-400 hover:text-white p-1 rounded-lg transition"
          title="Dismiss notification"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  )
}

import { WifiOff, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function OfflineModeBanner() {
  const { isOfflineMode, toggleOfflineMode, activePatientId } = useApp()

  if (!isOfflineMode) return null

  return (
    <div className="bg-gradient-to-r from-amber-950 via-amber-900 to-amber-950 border-b border-amber-500/50 text-amber-200 px-4 py-2.5 text-xs font-semibold shadow-lg transition-all animate-fadeIn">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 animate-pulse">
            <WifiOff size={14} />
          </div>
          <div>
            <span className="font-extrabold text-amber-100 uppercase tracking-wide">
              Dead-Zone Highway Mode Active (Zero Cellular / 5G Signal)
            </span>
            <span className="hidden md:inline text-amber-300 font-normal ml-2">
              • Trauma vitals decrypt client-side from QR payload. Zero server roundtrips needed.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/emergency/${activePatientId}`}
            className="px-3 py-1 bg-amber-500 text-slate-950 hover:bg-amber-400 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all"
          >
            <span>Test Offline Emergency ID</span>
            <ArrowRight size={12} />
          </Link>
          <button
            onClick={toggleOfflineMode}
            className="px-2.5 py-1 bg-slate-950/60 hover:bg-slate-950 border border-amber-500/40 text-amber-300 rounded-lg text-[11px] font-medium transition-colors"
          >
            Reconnect Signal
          </button>
        </div>
      </div>
    </div>
  )
}

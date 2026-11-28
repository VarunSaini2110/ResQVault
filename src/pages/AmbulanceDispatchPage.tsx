import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Radio,
  MapPin,
  Ambulance,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Activity,
  Navigation,
  ExternalLink
} from 'lucide-react'
import { playAmbulanceDispatchRadioChime } from '../utils/soundEffects'

interface Incident {
  id: string
  patientId: string
  patientName: string
  bloodGroup: string
  allergies: string
  locationName: string
  coords: { lat: number; lng: number }
  timeAgo: string
  severity: 'CRITICAL' | 'HIGH' | 'STABILIZED'
  dispatchedUnit?: string
  etaSeconds?: number
}

export default function AmbulanceDispatchPage() {
  const [incidents, setIncidents] = useState<Incident[]>([
    {
      id: 'INC-991',
      patientId: 'RQV-8821',
      patientName: 'Varun Saini',
      bloodGroup: 'O+',
      allergies: 'Penicillin Anaphylaxis Risk',
      locationName: 'NH-44 Highway Mile 18, Near Chandigarh Bypass',
      coords: { lat: 30.7046, lng: 76.7179 },
      timeAgo: '2 mins ago',
      severity: 'CRITICAL',
      dispatchedUnit: undefined,
      etaSeconds: undefined
    },
    {
      id: 'INC-992',
      patientId: 'RQV-7719',
      patientName: 'Col. Harpreet Singh',
      bloodGroup: 'AB+',
      allergies: 'Latex & Morphine Alert (Active Warfarin)',
      locationName: 'Sector 35 Urban Crossing, Mohali',
      coords: { lat: 30.7333, lng: 76.7794 },
      timeAgo: '7 mins ago',
      severity: 'HIGH',
      dispatchedUnit: 'ALS Unit 108-Alpha',
      etaSeconds: 240
    },
    {
      id: 'INC-993',
      patientId: 'RQV-4102',
      patientName: 'Dr. Ananya Roy',
      bloodGroup: 'B-',
      allergies: 'Sulfa & NSAID Allergy (Cardiac SVT)',
      locationName: 'Metro Hub Gate 3, Sector 62',
      coords: { lat: 30.6942, lng: 76.6657 },
      timeAgo: '14 mins ago',
      severity: 'STABILIZED',
      dispatchedUnit: 'Mobile ICU Unit 4',
      etaSeconds: 0
    }
  ])

  const [selectedIncident, setSelectedIncident] = useState<Incident>(incidents[0])

  // Countdown timer for dispatched ambulance ETAs
  useEffect(() => {
    const timer = setInterval(() => {
      setIncidents(prev =>
        prev.map(inc => {
          if (inc.etaSeconds && inc.etaSeconds > 0) {
            return { ...inc, etaSeconds: inc.etaSeconds - 1 }
          }
          return inc
        })
      )
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleDispatchAmbulance = (incidentId: string) => {
    try {
      playAmbulanceDispatchRadioChime()
    } catch (_e) {}

    setIncidents(prev =>
      prev.map(inc => {
        if (inc.id === incidentId) {
          return {
            ...inc,
            dispatchedUnit: 'ALS Trauma Unit 108-Bravo (Nearest)',
            etaSeconds: 360,
            severity: 'HIGH'
          }
        }
        return inc
      })
    )

    if (selectedIncident.id === incidentId) {
      setSelectedIncident(prev => ({
        ...prev,
        dispatchedUnit: 'ALS Trauma Unit 108-Bravo (Nearest)',
        etaSeconds: 360,
        severity: 'HIGH'
      }))
    }
  }

  const formatEta = (sec?: number) => {
    if (!sec || sec <= 0) return 'Arrived on Scene'
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}m ${s.toString().padStart(2, '0')}s`
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 p-4 sm:p-6 md:p-8 space-y-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Command Center Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-red-600/15 border border-red-500/30 flex items-center justify-center text-red-400 shadow-md shadow-red-600/10">
              <Radio size={28} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white">Emergency Dispatch Command Center</h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 animate-pulse">
                  Live Dispatch Feed
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 font-medium">
                Real-time roadside trauma beacons, automated GPS coordinates & ambulance allocation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs bg-slate-950/80 border border-slate-800 px-4 py-2.5 rounded-2xl font-mono text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span>3 Active Beacons • Highway Corridor Online</span>
          </div>
        </div>

        {/* Local Hospital Trauma Bed & Blood Reserves Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                <Building2 size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Apollo Trauma Center</h4>
                <p className="text-[11px] text-slate-400">Level-1 Trauma Hub</p>
              </div>
            </div>
            <div className="text-right text-xs">
              <span className="text-emerald-400 font-bold block">4 ICU Beds Free</span>
              <span className="text-slate-400 font-mono text-[10px]">O+ Reserves: 16 Units</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Building2 size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Fortis Healthcare</h4>
                <p className="text-[11px] text-slate-400">Cardiac Trauma Hub</p>
              </div>
            </div>
            <div className="text-right text-xs">
              <span className="text-emerald-400 font-bold block">2 ICU Beds Free</span>
              <span className="text-slate-400 font-mono text-[10px]">B- Reserves: 6 Units</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
                <Building2 size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">PGI Trauma Center</h4>
                <p className="text-[11px] text-slate-400">Apex Regional Hospital</p>
              </div>
            </div>
            <div className="text-right text-xs">
              <span className="text-amber-400 font-bold block">1 ICU Bed Free</span>
              <span className="text-slate-400 font-mono text-[10px]">AB+ Reserves: 24 Units</span>
            </div>
          </div>
        </div>

        {/* Main Incident Feed & Dispatcher Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Incident List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Activity size={15} className="text-red-400" /> Active Emergency Scan Incidents ({incidents.length})
            </h3>

            <div className="space-y-3">
              {incidents.map(inc => (
                <div
                  key={inc.id}
                  onClick={() => setSelectedIncident(inc)}
                  className={`p-5 rounded-3xl border transition-all cursor-pointer space-y-3 ${
                    selectedIncident.id === inc.id
                      ? 'bg-slate-900 border-red-500/50 shadow-xl shadow-red-950/20'
                      : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400">{inc.id}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            inc.severity === 'CRITICAL'
                              ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                              : inc.severity === 'HIGH'
                              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                              : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {inc.severity}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white mt-1">{inc.patientName}</h4>
                    </div>

                    <div className="text-center px-3 py-1 rounded-xl bg-red-600/20 border border-red-500/30">
                      <span className="text-xs font-black text-red-400">{inc.bloodGroup}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 flex items-center gap-1.5 font-medium">
                    <MapPin size={13} className="text-red-400 flex-shrink-0" />
                    <span className="truncate">{inc.locationName}</span>
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
                    <span>{inc.timeAgo}</span>
                    <span className="text-indigo-400 font-semibold font-mono">
                      {inc.dispatchedUnit ? `Unit: ${inc.dispatchedUnit}` : 'Unit Pending'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Incident Tactical Detail */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <span className="text-xs font-mono text-slate-400">Incident Beacon: {selectedIncident.id}</span>
                  <h2 className="text-2xl font-black text-white mt-0.5">{selectedIncident.patientName}</h2>
                  <p className="text-xs text-slate-400">
                    Patient ID: <span className="font-mono text-indigo-300 font-bold">{selectedIncident.patientId}</span> • Blood Group:{' '}
                    <span className="text-red-400 font-bold">{selectedIncident.bloodGroup}</span>
                  </p>
                </div>

                <Link
                  to={`/emergency/${selectedIncident.patientId}`}
                  target="_blank"
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <ExternalLink size={13} /> Open Live Triage View
                </Link>
              </div>

              {/* Lethal Allergy Warning */}
              <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/40 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wide">
                  <AlertTriangle size={15} /> Lethal Allergy / Clinical Risk Flags
                </div>
                <p className="text-sm font-semibold text-red-200">{selectedIncident.allergies}</p>
              </div>

              {/* Simulated GPS Radar Map */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-400 flex items-center gap-1.5">
                    <Navigation size={14} className="text-sky-400" /> GPS Geolocation Lock
                  </span>
                  <a
                    href={`https://maps.google.com/?q=${selectedIncident.coords.lat},${selectedIncident.coords.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-400 hover:underline font-bold"
                  >
                    Open Google Maps →
                  </a>
                </div>

                {/* Radar Graphic Canvas */}
                <div className="h-44 bg-slate-900/60 rounded-xl border border-slate-800/80 flex flex-col items-center justify-center relative overflow-hidden text-center p-4">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.15)_0%,transparent_60%)]" />
                  <div className="w-12 h-12 rounded-full bg-red-600/20 border-2 border-red-500 flex items-center justify-center text-red-500 animate-ping absolute" />
                  <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white font-bold relative z-10 shadow-lg">
                    <MapPin size={18} />
                  </div>
                  <span className="text-xs font-bold text-white mt-3 relative z-10">
                    {selectedIncident.locationName}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 mt-0.5 relative z-10">
                    {selectedIncident.coords.lat}° N, {selectedIncident.coords.lng}° E
                  </span>
                </div>
              </div>

              {/* Dispatch Action Panel */}
              <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-400 block font-medium">Ambulance Dispatch Status:</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Ambulance size={18} className="text-indigo-400" />
                    <span className="text-sm font-bold text-white">
                      {selectedIncident.dispatchedUnit || 'No Unit Dispatched Yet'}
                    </span>
                  </div>
                  {selectedIncident.etaSeconds !== undefined && (
                    <span className="text-xs text-emerald-400 font-mono mt-0.5 block">
                      ⏱️ ETA: {formatEta(selectedIncident.etaSeconds)}
                    </span>
                  )}
                </div>

                {!selectedIncident.dispatchedUnit ? (
                  <button
                    onClick={() => handleDispatchAmbulance(selectedIncident.id)}
                    className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-2xl text-xs font-bold shadow-xl shadow-red-600/30 flex items-center justify-center gap-2 transition"
                  >
                    <Ambulance size={16} /> Dispatch Nearest ALS Unit 108
                  </button>
                ) : (
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                    <CheckCircle2 size={16} className="text-emerald-400" />
                    <span>Unit En Route to Trauma Site</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

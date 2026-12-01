import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import ResQNavbar from './components/ResQNavbar'
import MobileBottomNav from './components/MobileBottomNav'
import AuthModal from './components/AuthModal'
import { ToastNotification } from './components/ToastNotification'
import LandingPage from './pages/LandingPage'
import PatientDashboardPage from './pages/PatientDashboardPage'
import DoctorPortalPage from './pages/DoctorPortalPage'
import EmergencyTriagePage from './pages/EmergencyTriagePage'
import ArchitectureSecurityPage from './pages/ArchitectureSecurityPage'
import EmergencySimulatorPage from './pages/EmergencySimulatorPage'
import QRScannerPage from './pages/QRScannerPage'

function LayoutWithNav() {
  const location = useLocation()
  return (
    <div className="min-h-screen bg-[#090d16] flex flex-col">
      <ResQNavbar />
      <ToastNotification />
      <main key={location.pathname} className="flex-1 pb-24 md:pb-6 resq-page-enter">
        <Outlet />
      </main>
      <MobileBottomNav />
      <AuthModal />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Main pages with Navigation Header */}
          <Route element={<LayoutWithNav />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<PatientDashboardPage />} />
            <Route path="/doctor" element={<DoctorPortalPage />} />
            <Route path="/emergency/:patientId" element={<EmergencyTriagePage />} />
            <Route path="/scanner" element={<QRScannerPage />} />
            <Route path="/dispatch" element={<Navigate to="/" replace />} />
            <Route path="/simulator" element={<EmergencySimulatorPage />} />
            <Route path="/architecture" element={<ArchitectureSecurityPage />} />
          </Route>

          {/* Quick aliases */}
          <Route path="/emergency" element={<Navigate to="/emergency/RQV-8821" replace />} />
          <Route path="/patient" element={<Navigate to="/dashboard" replace />} />
          <Route path="/security" element={<Navigate to="/architecture" replace />} />
          <Route path="/simulation" element={<Navigate to="/simulator" replace />} />
          <Route path="/scan" element={<Navigate to="/scanner" replace />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

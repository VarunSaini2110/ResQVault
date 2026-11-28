import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import ResQNavbar from './components/ResQNavbar'
import OfflineModeBanner from './components/OfflineModeBanner'
import AuthModal from './components/AuthModal'
import { ToastNotification } from './components/ToastNotification'
import LandingPage from './pages/LandingPage'
import PatientDashboardPage from './pages/PatientDashboardPage'
import DoctorPortalPage from './pages/DoctorPortalPage'
import EmergencyTriagePage from './pages/EmergencyTriagePage'
import ArchitectureSecurityPage from './pages/ArchitectureSecurityPage'
import AmbulanceDispatchPage from './pages/AmbulanceDispatchPage'
import EmergencySimulatorPage from './pages/EmergencySimulatorPage'
import QRScannerPage from './pages/QRScannerPage'
import PresentationPage from './pages/PresentationPage'

function LayoutWithNav() {
  return (
    <div className="min-h-screen bg-[#090d16] flex flex-col">
      <ResQNavbar />
      <OfflineModeBanner />
      <ToastNotification />
      <main className="flex-1">
        <Outlet />
      </main>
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
            <Route path="/dispatch" element={<AmbulanceDispatchPage />} />
            <Route path="/simulator" element={<EmergencySimulatorPage />} />
            <Route path="/architecture" element={<ArchitectureSecurityPage />} />
            <Route path="/presentation" element={<PresentationPage />} />
          </Route>

          {/* Quick aliases */}
          <Route path="/slides" element={<Navigate to="/presentation" replace />} />
          <Route path="/ppt" element={<Navigate to="/presentation" replace />} />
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

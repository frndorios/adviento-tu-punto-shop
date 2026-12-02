import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { LandingPage } from './pages/LandingPage'
import { AuthPage } from './pages/AuthPage'
import { DashboardPage } from './pages/DashboardPage'
import { CreateWizardPage } from './pages/CreateWizardPage'
import { EditorPage } from './pages/EditorPage'
import { CalendarViewPage } from './pages/CalendarViewPage'
import { KeepsakePdfPage } from './pages/KeepsakePdfPage'

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/panel" element={<DashboardPage />} />
          <Route path="/crear" element={<CreateWizardPage />} />
          <Route path="/e/:id" element={<EditorPage />} />
          <Route path="/e/:id/vista" element={<CalendarViewPage previewMode />} />
          <Route path="/e/:id/recuerdo" element={<KeepsakePdfPage previewMode />} />
          <Route path="/c/:slug" element={<CalendarViewPage />} />
          <Route path="/c/:slug/recuerdo" element={<KeepsakePdfPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App

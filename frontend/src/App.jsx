import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyOtp from './pages/VerifyOtp'
import { Toaster } from 'react-hot-toast'
import Dashboard from './pages/Dashboard'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import History from './pages/History'
import Research from './pages/Research'
import MentalHealth from './pages/MentalHealth'
import Settings from './pages/Settings'
import { EEGProvider } from './context/EEGContext'
import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom'

import ProtectedRoute from './components/ProtectedRoute'

function PagePlaceholder({ title }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <h1 className="text-3xl font-bold text-cyan-400">
        NeuroRAG — {title}
      </h1>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
    <EEGProvider>
    <Toaster position="top-right" />
      <Routes>
        {/* Public pages */}
         <Route path="/" element={<Landing />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/login" element={<Login />} />
        <Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>

<Route
  path="/reset-password"
  element={<ResetPassword />}
/>

        {/* Protected pages */}
        


       <Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
<Route
  path="/research"
  element={
    <ProtectedRoute>
      <Research />
    </ProtectedRoute>
  }
/>
        <Route
  path="/history"
  element={
    <ProtectedRoute>
      <History />
    </ProtectedRoute>
  }
/>

        <Route
          path="/results/:id"
          element={
            <ProtectedRoute>
              <PagePlaceholder title="Result Details" />
            </ProtectedRoute>
          }
        />

        <Route
  path="/mental-health"
  element={
    <ProtectedRoute>
      <MentalHealth />
    </ProtectedRoute>
  }
/>
        <Route
  path="/settings"
  element={
    <ProtectedRoute>
      <Settings />
    </ProtectedRoute>
  }
/>

        {/* Unknown routes */}
        <Route path="*" element={<PagePlaceholder title="404 — Page Not Found" />} />
      </Routes>
      </EEGProvider>
    </BrowserRouter>
  )
}

export default App


import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  ArrowLeft,
  User,
  Globe,
  ShieldCheck,
  Bell,
  LogOut,
  Save,
} from 'lucide-react'
import toast from 'react-hot-toast'

function Settings() {
      const navigate = useNavigate()
  const { logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [name, setName] = useState('NeuroRAG User')
  const [language, setLanguage] = useState('English')
  const [notifications, setNotifications] = useState(true)

  function handleSave() {
    // Demo only: settings are stored in component state.
    toast.success('Settings updated for this session!')
  }

  async function handleLogout() {
  try {
    setIsLoggingOut(true)

    await logout()

    toast.success('Logged out successfully!')
    navigate('/login', { replace: true })

  } catch (error) {
    console.error('Logout failed:', error)
    toast.error('Logout failed. Please try again.')
  } finally {
    setIsLoggingOut(false)
  }
}

  return (
    <main className="min-h-screen bg-[#F5F1E8] px-6 py-10 text-[#34483B]">
      <div className="mx-auto max-w-4xl">

        <Link
          to="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-[#657A68] hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <header className="mb-10">
          <p className="mb-2 text-sm tracking-widest text-[#657A68]">
            ACCOUNT PREFERENCES
          </p>

          <h1 className="mb-3 text-4xl font-semibold">
            Settings
          </h1>

          <p className="text-[#657A68]">
            Manage your profile and application preferences.
          </p>
        </header>

        <section className="mb-6 rounded-3xl border border-[#D9D5C9] bg-white/70 p-7 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#C8D8C0] p-3">
              <User size={22} />
            </div>
            <h2 className="text-xl font-semibold">Profile Information</h2>
          </div>

          <label className="mb-2 block text-sm font-medium">
            Display Name
          </label>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[#D9D5C9] bg-[#F5F1E8] p-3 outline-none focus:ring-2 focus:ring-[#657A68]"
            placeholder="Enter your name"
          />

          <p className="mt-2 text-xs text-[#657A68]">
            Demo profile information. It is not yet saved to your account.
          </p>
        </section>

        <section className="mb-6 rounded-3xl border border-[#D9D5C9] bg-white/70 p-7 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#D5D9E8] p-3">
              <Globe size={22} />
            </div>
            <h2 className="text-xl font-semibold">Language Preferences</h2>
          </div>

          <label className="mb-2 block text-sm font-medium">
            Preferred Language
          </label>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-xl border border-[#D9D5C9] bg-[#F5F1E8] p-3 outline-none focus:ring-2 focus:ring-[#657A68]"
          >
            <option>English</option>
            <option>Hindi</option>
            <option>Telugu</option>
          </select>

          <p className="mt-2 text-xs text-[#657A68]">
            This is a preference selector. It does not translate the application yet.
          </p>
        </section>

        <section className="mb-6 rounded-3xl border border-[#D9D5C9] bg-white/70 p-7 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-[#E8C9B8] p-3">
              <Bell size={22} />
            </div>
            <h2 className="text-xl font-semibold">Notifications</h2>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-4">
            <span>
              <span className="block font-medium">
                Enable notifications
              </span>
              <span className="text-sm text-[#657A68]">
                Demo preference toggle
              </span>
            </span>

            <input
              type="checkbox"
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
              className="h-5 w-5 accent-[#657A68]"
            />
          </label>
        </section>

        <section className="mb-6 rounded-3xl border border-[#D9D5C9] bg-white/70 p-7 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-[#D9C6D5] p-3">
              <ShieldCheck size={22} />
            </div>
            <h2 className="text-xl font-semibold">Privacy & Data</h2>
          </div>

          <p className="leading-7 text-[#657A68]">
            EEG recordings are sensitive research data. Upload and processing
            must follow informed-consent, access-control and data-protection
            requirements. Do not upload another person's EEG data without
            appropriate permission.
          </p>
        </section>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-full bg-[#657A68] px-7 py-3 text-white hover:bg-[#4F6553]"
          >
            <Save size={18} />
            Save Preferences
          </button>

          <button
  onClick={handleLogout}
  disabled={isLoggingOut}
            className="inline-flex items-center gap-2 rounded-full bg-[#D9C6D5] px-7 py-3 text-[#34483B] hover:bg-[#C8B2C5]"
          >
            <LogOut size={18} />
            {isLoggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>

        <p className="mt-6 text-xs leading-6 text-[#657A68]">
          Demo settings only. Preferences are currently held in local
          component state and are not persisted to your account.
        </p>

      </div>
    </main>
  )
}

export default Settings

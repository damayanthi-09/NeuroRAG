

import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, LockKeyhole } from 'lucide-react'
import toast from 'react-hot-toast'

import { resetPassword } from '../api/auth'

function ResetPassword() {
  const location = useLocation()
  const navigate = useNavigate()

  const emailFromPreviousPage = location.state?.email || ''

  const [email, setEmail] = useState(emailFromPreviousPage)
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (otp.length !== 6) {
      toast.error('Please enter the 6-digit OTP.')
      return
    }

    if (password.length < 8) {
      toast.error('Password must be at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await resetPassword({
        email: email.trim(),
        otp,
        password,
      })

      if (!response.success) {
        throw new Error(response.message || 'Password reset failed.')
      }

      toast.success('Password reset successfully.')
      navigate('/login')
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F1E8] px-6 py-12 text-[#34483B]">
      <div className="mx-auto max-w-md">

        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm text-[#657A68] hover:underline"
        >
          <ArrowLeft size={18} />
          Back to login
        </Link>

        <section className="mt-8 rounded-3xl border border-[#D9C6D5] bg-white/80 p-8 shadow-sm">

          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8EFE5]">
            <LockKeyhole size={26} className="text-[#657A68]" />
          </div>

          <p className="text-sm font-medium tracking-widest text-[#657A68]">
            ACCOUNT RECOVERY
          </p>

          <h1 className="mt-2 text-3xl font-semibold">
            Reset password
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#657A68]">
            Enter the OTP and choose a new password for your account.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Email address
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="w-full rounded-2xl border border-[#D9C6D5] bg-white px-4 py-3 outline-none focus:border-[#657A68]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                6-digit OTP
              </label>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="000000"
                required
                className="w-full rounded-2xl border border-[#D9C6D5] bg-white px-4 py-3 tracking-[0.3em] outline-none focus:border-[#657A68]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                New password
              </label>

              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
                placeholder="At least 8 characters"
                className="w-full rounded-2xl border border-[#D9C6D5] bg-white px-4 py-3 outline-none focus:border-[#657A68]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Confirm new password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={8}
                required
                placeholder="Enter password again"
                className="w-full rounded-2xl border border-[#D9C6D5] bg-white px-4 py-3 outline-none focus:border-[#657A68]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#657A68] px-6 py-3 font-medium text-white transition hover:bg-[#4F6553] disabled:opacity-50"
            >
              {loading ? 'Resetting...' : 'Reset password'}
            </button>

          </form>

        </section>
      </div>
    </main>
  )
}

export default ResetPassword

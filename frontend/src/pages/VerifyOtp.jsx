
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Brain, Mail, ArrowRight, Leaf } from 'lucide-react'
import toast from 'react-hot-toast'
import { verifyOtp, resendOtp } from '../api/auth'

function VerifyOtp() {
  const location = useLocation()
  const navigate = useNavigate()

  const email = location.state?.email || ''

  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()

    if (!/^\d{6}$/.test(otp)) {
      toast.error('Please enter a valid 6-digit OTP.')
      return
    }

    setLoading(true)

    try {
      const result = await verifyOtp({ email, otp })

      if (!result.success) {
        throw new Error(result.message || 'OTP verification failed.')
      }

      toast.success('Email verified successfully!')
      navigate('/login')
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        'Verification failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (!email) {
      toast.error('Please register again to continue.')
      return
    }

    setResending(true)

    try {
      const result = await resendOtp({ email })

      if (!result.success) {
        throw new Error(result.message || 'Could not resend OTP.')
      }

      toast.success('A new OTP request was sent.')
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        'Could not resend OTP.'
      )
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F1E8] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#DFE2D7] bg-[#FBF9F3] shadow-xl shadow-[#75846B]/10 md:grid-cols-2">

        {/* Left panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#E3EBDD] p-9 md:p-12">
          <div className="absolute -right-16 top-20 h-64 w-64 rounded-full bg-[#C8D8C0]/70 blur-3xl" />

          <Link to="/" className="relative flex items-center gap-3">
            <Brain size={30} className="text-[#607B61]" />
            <span className="text-2xl font-bold text-[#405343]">
              NeuroRAG
            </span>
          </Link>

          <div className="relative my-16">
            <Leaf size={38} className="mb-6 text-[#607B61]" />

            <h1 className="text-4xl font-semibold leading-tight text-[#405343]">
              One little step before your journey begins.
            </h1>

            <p className="mt-5 leading-8 text-[#718073]">
              Verify your email address to continue exploring
              the connection between neuroscience and language.
            </p>
          </div>

          <p className="relative text-sm text-[#879285]">
            Neuroscience · Research · Language
          </p>
        </div>

        {/* OTP form */}
        <div className="flex flex-col justify-center p-8 md:p-14">
          <div className="mb-7 inline-flex w-fit rounded-2xl bg-[#E9E4EF] p-4">
            <Mail size={30} className="text-[#777A9C]" />
          </div>

          <span className="text-sm font-semibold tracking-widest text-[#82927D]">
            EMAIL VERIFICATION
          </span>

          <h2 className="mt-3 text-3xl font-semibold text-[#405343]">
            Verify your email
          </h2>

          <p className="mt-4 leading-7 text-[#879285]">
            Enter the six-digit verification code sent to:
          </p>

          <p className="mt-2 break-all font-semibold text-[#607B61]">
            {email || 'Your registered email address'}
          </p>

          <form onSubmit={handleSubmit} className="mt-9">
            <label className="mb-3 block text-sm font-medium text-[#536A56]">
              Six-digit OTP
            </label>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
              }
              placeholder="000000"
              required
              className="w-full rounded-xl border border-[#DCE0D3] bg-white px-5 py-5 text-center text-3xl font-semibold tracking-[0.5em] text-[#405343] outline-none transition focus:border-[#829A7C] focus:ring-2 focus:ring-[#E3EBDD]"
            />

            <button
              type="submit"
              disabled={loading || !email}
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-[#607B61] py-4 font-semibold text-white transition hover:bg-[#49664F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Verifying...' : 'Verify email'}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="mt-7 text-center text-sm text-[#879285]">
            Didn't receive the code?

            <button
              type="button"
              onClick={handleResend}
              disabled={resending || !email}
              className="ml-2 font-semibold text-[#607B61] hover:underline disabled:opacity-50"
            >
              {resending ? 'Sending...' : 'Resend OTP'}
            </button>
          </div>

          <Link
            to="/register"
            className="mt-7 text-center text-sm text-[#92998C] hover:text-[#607B61]"
          >
            ← Back to registration
          </Link>
        </div>
      </div>
    </div>
  )
}

export default VerifyOtp

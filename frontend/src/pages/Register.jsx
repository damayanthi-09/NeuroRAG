
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Brain, User, Mail, Lock, ArrowRight, Leaf } from 'lucide-react'
import toast from 'react-hot-toast'
import { registerUser } from '../api/auth'

function Register() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()

    if (password.length < 8) {
      toast.error('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const result = await registerUser({ name, email, password })

      if (!result.success) {
        throw new Error(result.message || 'Registration failed.')
      }

      toast.success('Registration successful! Verify your email.')
      navigate('/verify-otp', { state: { email } })
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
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

          <div className="relative my-12">
            <Leaf size={38} className="mb-6 text-[#607B61]" />

            <h1 className="text-4xl font-semibold leading-tight text-[#405343]">
              Begin your journey into neuroscience.
            </h1>

            <p className="mt-5 leading-8 text-[#718073]">
              Create your research account and explore
              the fascinating relationship between
              neural signals and language.
            </p>
          </div>

          <p className="relative text-sm text-[#879285]">
            Neuroscience · Research · Language
          </p>
        </div>

        {/* Registration form */}
        <div className="flex flex-col justify-center p-8 md:p-12">

          <span className="text-sm font-semibold tracking-widest text-[#82927D]">
            JOIN THE RESEARCH
          </span>

          <h2 className="mt-3 text-3xl font-semibold text-[#405343]">
            Create account
          </h2>

          <p className="mt-3 text-[#879285]">
            Enter your details to get started.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-[#536A56]">
                Full name
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#DCE0D3] bg-white px-4 focus-within:border-[#829A7C]">
                <User size={19} className="text-[#94A28F]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                  className="w-full bg-transparent py-3.5 text-[#405343] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#536A56]">
                Email address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#DCE0D3] bg-white px-4 focus-within:border-[#829A7C]">
                <Mail size={19} className="text-[#94A28F]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full bg-transparent py-3.5 text-[#405343] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#536A56]">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#DCE0D3] bg-white px-4 focus-within:border-[#829A7C]">
                <Lock size={19} className="text-[#94A28F]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  required
                  minLength={8}
                  className="w-full bg-transparent py-3.5 text-[#405343] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#536A56]">
                Confirm password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#DCE0D3] bg-white px-4 focus-within:border-[#829A7C]">
                <Lock size={19} className="text-[#94A28F]" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter password again"
                  required
                  className="w-full bg-transparent py-3.5 text-[#405343] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#607B61] py-4 font-semibold text-white transition hover:bg-[#49664F] disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create my account'}
              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <p className="mt-7 text-center text-sm text-[#879285]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#607B61] hover:underline"
            >
              Sign in
            </Link>
          </p>

          <Link
            to="/"
            className="mt-6 text-center text-sm text-[#92998C] hover:text-[#607B61]"
          >
            ← Back to home
          </Link>

        </div>
      </div>
    </div>
  )
}

export default Register

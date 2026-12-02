
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Brain, Leaf, Mail, Lock, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'

import { loginUser } from '../api/auth'
import { useAuth } from '../context/AuthContext'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setUser } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)

    try {
      const result = await loginUser({ email, password })

      if (!result.success || !result.user) {
        throw new Error('Login failed. Please check your details.')
      }

      setUser(result.user)
toast.success('Welcome back to NeuroRAG!')

const destination = location.state?.from?.pathname || '/dashboard'
navigate(destination, { replace: true })
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        'Something went wrong. Please try again.'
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

          <div className="relative my-16">
            <div className="mb-6 inline-flex rounded-2xl bg-[#D3DFCD] p-4">
              <Leaf size={34} className="text-[#607B61]" />
            </div>

            <h1 className="text-4xl font-semibold leading-tight text-[#405343]">
              Welcome back to your world of discovery.
            </h1>

            <p className="mt-5 leading-8 text-[#718073]">
              Continue exploring the fascinating connection
              between neural signals and language.
            </p>
          </div>

          <p className="relative text-sm text-[#879285]">
            Neuroscience · Research · Language
          </p>
        </div>

        {/* Login form */}
        <div className="flex flex-col justify-center p-8 md:p-14">
          <div>
            <span className="text-sm font-semibold tracking-widest text-[#82927D]">
              YOUR RESEARCH SPACE
            </span>

            <h2 className="mt-3 text-3xl font-semibold text-[#405343]">
              Sign in
            </h2>

            <p className="mt-3 text-[#879285]">
              Enter your details to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-9 space-y-6">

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
                  className="w-full bg-transparent py-4 text-[#405343] outline-none placeholder:text-[#ADB5A9]"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-[#536A56]">
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-[#789078] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#DCE0D3] bg-white px-4 focus-within:border-[#829A7C]">
                <Lock size={19} className="text-[#94A28F]" />

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full bg-transparent py-4 text-[#405343] outline-none placeholder:text-[#ADB5A9]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#607B61] py-4 font-semibold text-white transition hover:bg-[#49664F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign in to NeuroRAG'}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-[#879285]">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#607B61] hover:underline"
            >
              Create account
            </Link>
          </p>

          <Link
            to="/"
            className="mt-7 text-center text-sm text-[#92998C] hover:text-[#607B61]"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Login

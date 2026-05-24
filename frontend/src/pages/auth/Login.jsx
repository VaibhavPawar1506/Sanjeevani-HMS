import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { AlertCircle, Eye, EyeOff, ShieldCheck, HeartPulse, ChevronDown, Activity } from 'lucide-react'
import toast from 'react-hot-toast'
import { validateEmail, getErrorMessage } from '@/utils/helpers'
import { ROLE_LABELS } from '@/utils/constants'

export const Login = () => {
  const navigate = useNavigate()
  const { login, error, clearError, isLoading } = useAuthStore()

  const [email, setEmail] = useState('admin@hospital.com')
  const [password, setPassword] = useState('admin123')
  const [showPassword, setShowPassword] = useState(false)
  const [localError, setLocalError] = useState('')
  const [selectedRole, setSelectedRole] = useState('ADMIN')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const demoCredentials = {
    ADMIN: { email: 'admin@hospital.com', password: 'admin123' },
    DOCTOR: { email: 'alice@hospital.com', password: 'doctor123' },
    SURGEON: { email: 'alice@hospital.com', password: 'doctor123' },
    RECEPTIONIST: { email: 'receptionist@hospital.com', password: 'staff123' },
    NURSE: { email: 'nurse@hospital.com', password: 'staff123' },
    LAB_TECHNICIAN: { email: 'labtech@hospital.com', password: 'staff123' },
    PHARMACIST: { email: 'pharmacist@hospital.com', password: 'staff123' },
    WARD_BOY: { email: 'wardboy@hospital.com', password: 'staff123' },
  }

  useEffect(() => {
    clearError()
    const creds = demoCredentials[selectedRole]
    if (creds) {
      setEmail(creds.email)
      setPassword(creds.password)
    }
  }, [selectedRole, clearError])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLocalError('')

    if (!email.trim() || !validateEmail(email)) {
      setLocalError('Please enter a valid email address')
      return
    }

    if (!password) {
      setLocalError('Password is required')
      return
    }

    try {
      await login(email, password)
      toast.success('Login successful!')
      navigate('/dashboard')
    } catch (err) {
      const errorMsg = getErrorMessage(err)
      setLocalError(errorMsg)
      toast.error(errorMsg)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 relative overflow-hidden p-4 sm:p-8 font-sans">
      {/* Soft, airy dynamic background elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-sky-50 via-white to-teal-50" />
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-teal-300/20 blur-[120px] mix-blend-multiply animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-blue-300/20 blur-[120px] mix-blend-multiply" style={{ animation: 'pulse 5s infinite reverse' }} />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 rounded-[2rem] overflow-hidden border border-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] bg-white/60 backdrop-blur-3xl">
        
        {/* Left Branding Panel (Calm Healthcare Tones) */}
        <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-blue-600 to-teal-500 text-white relative overflow-hidden">
          {/* Subtle overlay pattern */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-10">
              <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-sm">
                <HeartPulse className="h-8 w-8 text-white drop-shadow-sm" />
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-tight text-white drop-shadow-sm">Sanjeevani</h1>
                <p className="text-teal-50 font-medium tracking-wider text-xs uppercase mt-0.5">Enterprise OS</p>
              </div>
            </div>
            
            <h2 className="text-4xl font-extrabold leading-tight mb-6 bg-gradient-to-br from-white to-teal-50 bg-clip-text text-transparent">
              Empowering care <br/> with intelligence.
            </h2>
            <p className="text-teal-50/90 text-lg max-w-sm leading-relaxed font-light">
              Experience seamless hospital operations with modern queueing, intelligent AI triage, and real-time patient synchronization.
            </p>
          </div>

          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-3 text-sm font-medium text-white bg-white/10 rounded-xl p-3 border border-white/20 backdrop-blur-md w-max shadow-sm">
              <ShieldCheck className="h-5 w-5 text-teal-200" />
              HIPAA Compliant Security
            </div>
            <div className="flex items-center gap-3 text-sm font-medium text-white bg-white/10 rounded-xl p-3 border border-white/20 backdrop-blur-md w-max shadow-sm">
              <Activity className="h-5 w-5 text-blue-200" />
              Real-time STOMP Sync
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-12 flex flex-col justify-center bg-white/80">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center shadow-md">
              <HeartPulse className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800">Sanjeevani</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Welcome back</h2>
            <p className="text-slate-500 mt-2 font-medium">Please sign in to your staff workspace</p>
          </div>

          {(localError || error) && (
            <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100 animate-in slide-in-from-top-2">
              <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-red-700">{localError || error}</p>
            </div>
          )}

          <div className="mb-6" ref={dropdownRef}>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Quick Demo Access</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full flex items-center justify-between px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:border-teal-400 hover:bg-white focus:ring-4 focus:ring-teal-500/10 transition-all shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                  {ROLE_LABELS[selectedRole]}
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {isDropdownOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white/95 backdrop-blur-xl border border-slate-100 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] max-h-[280px] overflow-auto animate-in fade-in slide-in-from-top-2">
                  <div className="p-1.5">
                    {Object.entries(ROLE_LABELS).filter(([r]) => r !== 'PATIENT').map(([role, label]) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setSelectedRole(role)
                          setIsDropdownOpen(false)
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                          selectedRole === role ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleLogin} noValidate className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-premium bg-slate-50/50 text-base focus:border-teal-400 focus:ring-teal-500/10"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-premium bg-slate-50/50 text-base pr-12 focus:border-teal-400 focus:ring-teal-500/10"
                  disabled={isLoading}
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-teal-600 rounded-lg hover:bg-teal-50 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isLoading} 
              className="w-full relative overflow-hidden inline-flex items-center justify-center rounded-xl font-bold transition-all duration-300 active:scale-95 bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40 hover:from-blue-500 hover:to-teal-400 px-6 py-3.5 text-base mt-4 border border-transparent"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Authenticating...
                </div>
              ) : 'Sign In to Workspace'}
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-xs text-slate-400 font-medium tracking-wide">
              Protected by Sanjeevani Security &bull; v2.0
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { userAPI } from '@/api/user'
import {
  LayoutDashboard, Users, Stethoscope, Calendar, FileText, Pill,
  CreditCard, X, User, Bed, Activity, Edit2, Check, Phone, Mail, Shield
} from 'lucide-react'
import { USER_ROLES } from '@/utils/constants'
import toast from 'react-hot-toast'

const navigationMap = {
  [USER_ROLES.ADMIN]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Staff', icon: Users, path: '/dashboard/staff' },
    { label: 'Patients', icon: User, path: '/dashboard/patients' },
    { label: 'Billing', icon: CreditCard, path: '/dashboard/billing' },
  ],
  [USER_ROLES.HOSPITAL_ADMIN]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Staff', icon: Users, path: '/dashboard/staff' },
    { label: 'Patients', icon: User, path: '/dashboard/patients' },
    { label: 'Billing', icon: CreditCard, path: '/dashboard/billing' },
  ],
  [USER_ROLES.DOCTOR]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Appointments', icon: Calendar, path: '/dashboard/appointments' },
    { label: 'Patients', icon: User, path: '/dashboard/patients' },
    { label: 'Prescriptions', icon: Pill, path: '/dashboard/prescriptions' },
    { label: 'Lab Reports', icon: FileText, path: '/dashboard/lab-reports' },
  ],
  [USER_ROLES.SURGEON]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Appointments', icon: Calendar, path: '/dashboard/appointments' },
    { label: 'Patients', icon: User, path: '/dashboard/patients' },
    { label: 'Prescriptions', icon: Pill, path: '/dashboard/prescriptions' },
    { label: 'Lab Reports', icon: FileText, path: '/dashboard/lab-reports' },
  ],
  [USER_ROLES.RECEPTIONIST]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Queue', icon: Users, path: '/dashboard/queue' },
    { label: 'Patients', icon: User, path: '/dashboard/patients' },
    { label: 'Appointments', icon: Calendar, path: '/dashboard/appointments' },
    { label: 'Billing', icon: CreditCard, path: '/dashboard/billing' },
    { label: 'Admissions', icon: Activity, path: '/dashboard/admissions' },
  ],
  [USER_ROLES.NURSE]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Queue', icon: Users, path: '/dashboard/queue' },
    { label: 'Appointments', icon: Calendar, path: '/dashboard/appointments' },
    { label: 'Patients', icon: User, path: '/dashboard/patients' },
    { label: 'Admissions', icon: Activity, path: '/dashboard/admissions' },
    { label: 'Wards', icon: Bed, path: '/dashboard/wards' },
  ],
  [USER_ROLES.WARD_BOY]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Wards', icon: Bed, path: '/dashboard/wards' },
  ],
  [USER_ROLES.LAB_TECHNICIAN]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Lab Reports', icon: FileText, path: '/dashboard/lab-reports' },
  ],
  [USER_ROLES.PHARMACIST]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Prescriptions', icon: Pill, path: '/dashboard/prescriptions' },
    { label: 'Billing', icon: CreditCard, path: '/dashboard/billing' },
  ],
  [USER_ROLES.PATIENT]: []
}

export const Sidebar = ({ isOpen, onToggle }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, setUser } = useAuthStore()
  const [profileEditing, setProfileEditing] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })

  const navItems = navigationMap[user?.role] || []
  const showSectionOutlines = navItems.length > 0
  const showProfile = user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.HOSPITAL_ADMIN

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user?.fullName || user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
      })
    }
  }, [user])

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    setProfileLoading(true)
    try {
      await userAPI.updateProfile(profileForm)
      setUser({ ...user, ...profileForm })
      toast.success('Profile updated successfully')
      setProfileEditing(false)
    } catch (err) {
      toast.error(err.message || 'Failed to update profile')
    } finally {
      setProfileLoading(false)
    }
  }

  const isActive = (path) => {
    if (path === '/dashboard') return location.pathname === path
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-slate-900/30 z-30 lg:hidden backdrop-blur-sm transition-opacity" onClick={onToggle} />}
      {/* Desktop spacer to push content */}
      <div className={`hidden lg:block transition-all duration-300 ease-in-out flex-shrink-0 ${isOpen ? 'w-64 mr-4' : 'w-0 mr-0'}`} />
      
      <aside className={`fixed inset-y-4 left-4 w-64 glass-card overflow-hidden transition-transform duration-300 z-40 flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-[120%]'}`}>
        <div className="flex h-16 items-center justify-between border-b border-slate-200/50 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white shadow-lg shadow-blue-500/20">SH</div>
            <div>
              <h2 className="text-sm font-semibold leading-none text-slate-900">Sanjeevani</h2>
              <p className="mt-0.5 text-[11px] text-slate-500">Hospital Management</p>
            </div>
          </div>
          <button onClick={onToggle} className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700" aria-label="Close navigation">
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.path)
            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path)
                  if (window.innerWidth < 1024) onToggle()
                }}
                className={`w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                  showSectionOutlines ? 'border shadow-sm' : ''
                } ${
                  active
                    ? `${showSectionOutlines ? 'border-blue-200' : ''} bg-blue-50 text-blue-700 font-medium`
                    : `${showSectionOutlines ? 'border-slate-200/80' : ''} text-slate-600 hover:bg-slate-100 hover:text-slate-900`
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {showProfile && (
          <div className="border-t border-slate-200/50 p-3">
            {profileEditing ? (
              <form onSubmit={handleProfileSubmit} className="space-y-2">
                <input
                  type="text"
                  value={profileForm.fullName}
                  onChange={e => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  className="input-field h-9 text-xs"
                  placeholder="Full name"
                  required
                />
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="input-field h-9 text-xs"
                  placeholder="Email"
                  required
                />
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="input-field h-9 text-xs"
                  placeholder="Phone"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="flex h-9 flex-1 items-center justify-center gap-1 rounded-md bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileEditing(false)
                      setProfileForm({
                        fullName: user?.fullName || user?.name || '',
                        email: user?.email || '',
                        phone: user?.phone || '',
                      })
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    aria-label="Cancel profile editing"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-lg border border-slate-200/80 bg-white/70 p-3 shadow-sm">
                <div className="mb-3 flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                    {user?.fullName ? user.fullName.substring(0, 2).toUpperCase() : 'HA'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{user?.fullName || user?.name || 'Hospital Admin'}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500">Administrator</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{user?.email || 'admin@hospital.com'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{user?.phone || '+91 90000 00001'}</span>
                  </div>
                  <div className="flex items-center gap-2 capitalize">
                    <Shield className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{user?.role ? user.role.toLowerCase().replace('_', ' ') : 'hospital admin'}</span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-[2.25rem_1fr] gap-2">
                  <button
                    onClick={() => setProfileEditing(true)}
                    className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white text-blue-600 hover:bg-blue-50"
                    aria-label="Edit profile"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => navigate('/dashboard/settings')}
                    className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Settings
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </>
  )
}

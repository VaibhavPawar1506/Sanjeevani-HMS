import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Menu, Bell, LogOut, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { ROLE_LABELS } from '@/utils/constants'
import { formatDateRelative, getInitials } from '@/utils/helpers'
import { useNotifications } from '@/hooks/useNotifications'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/dashboard/doctors': 'Doctors',
  '/dashboard/staff': 'Staff',
  '/dashboard/patients': 'Patients',
  '/dashboard/appointments': 'Appointments',
  '/dashboard/lab-reports': 'Lab Reports',
  '/dashboard/billing': 'Billing',
  '/dashboard/wards': 'Wards',
  '/dashboard/settings': 'Settings',
  '/dashboard/prescriptions': 'Prescriptions',
  '/dashboard/admissions': 'Admissions',
}

export const Header = ({ onMenuClick }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const [showDropdown, setShowDropdown] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const dropdownRef = useRef(null)
  const notificationRef = useRef(null)
  const { notifications, unreadCount, isLoading: notificationsLoading, markAsRead } = useNotifications()

  const pageTitle = pageTitles[location.pathname] || 'Dashboard'

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Logged out successfully')
      navigate('/login')
    } catch (error) {
      toast.error('Logout failed')
    }
  }

  return (
    <header className="relative z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <p className="text-xs font-medium uppercase text-slate-500">Workspace</p>
          <h1 className="text-base font-semibold text-slate-900">{pageTitle}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold leading-none text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
                  <span className="text-xs text-slate-500">{unreadCount} unread</span>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {notificationsLoading ? (
                  <p className="px-4 py-5 text-sm text-slate-500">Loading notifications...</p>
                ) : notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() => markAsRead(notification.id)}
                      className="block w-full border-b border-slate-100 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-slate-50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium text-slate-900">{notification.title}</p>
                        <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-blue-600" />
                      </div>
                      <p className="mt-1 text-sm leading-5 text-slate-600">{notification.message}</p>
                      <p className="mt-2 text-xs text-slate-400">{formatDateRelative(notification.createdAt)}</p>
                    </button>
                  ))
                ) : (
                  <p className="px-4 py-5 text-sm text-slate-500">No unread notifications.</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 rounded-md p-1.5 transition-colors hover:bg-slate-100"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-700 text-xs font-medium text-white">
              {getInitials(user?.fullName || user?.name || 'U')}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-medium leading-none text-slate-900">
                {user?.fullName || user?.name || 'User'}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {ROLE_LABELS[user?.role] || user?.role}
              </p>
            </div>
          </button>

          {showDropdown && (
            <div className="absolute right-0 z-50 mt-2 w-56 rounded-lg border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-3.5 py-3">
                <p className="text-sm font-medium text-slate-900">
                  {user?.fullName || user?.name || 'User'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
              </div>

              <div className="p-1.5">
                <a
                  href="/dashboard/settings"
                  className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  Profile Settings
                </a>

                <button
                  onClick={() => {
                    handleLogout()
                    setShowDropdown(false)
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

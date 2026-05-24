import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { PageHeader } from '@/components/common/PageHeader'
import { userAPI } from '@/api/user'
import toast from 'react-hot-toast'

export const SettingsPage = () => {
  const { user, setUser } = useAuthStore()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    fullName: user?.fullName || user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await userAPI.updateProfile(form)
      setUser({ ...user, ...form })
      toast.success('Profile updated successfully')
      setIsEditing(false)
    } catch (err) {
      toast.error(err.message || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Workspace details and configuration" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card relative">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Profile</h2>
            {(user?.role === 'ADMIN' || user?.role === 'HOSPITAL_ADMIN') && !isEditing && (
              <button onClick={() => setIsEditing(true)} className="text-blue-600 hover:text-blue-800 text-xs font-medium">Edit</button>
            )}
          </div>
          
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <input type="text" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} className="input-field text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="input-field text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="input-field text-sm" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="btn-primary text-xs py-1.5" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" onClick={() => {
                  setIsEditing(false)
                  setForm({ fullName: user?.fullName || user?.name || '', email: user?.email || '', phone: user?.phone || '' })
                }} className="btn-secondary text-xs py-1.5" disabled={loading}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Name</dt>
                <dd className="font-medium text-slate-900">{user?.fullName || user?.name || '-'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Email</dt>
                <dd className="font-medium text-slate-900">{user?.email || '-'}</dd>
              </div>
              {(user?.role === 'ADMIN' || user?.role === 'HOSPITAL_ADMIN') && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Phone</dt>
                  <dd className="font-medium text-slate-900">{user?.phone || '-'}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Role</dt>
                <dd className="font-medium text-slate-900">{user?.role || '-'}</dd>
              </div>
            </dl>
          )}
        </div>

        <div className="card">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">API</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Backend URL</dt>
              <dd className="font-medium text-slate-900 text-xs">{import.meta.env.VITE_API_URL || 'http://localhost:10000'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Mobile app</dt>
              <dd className="font-medium text-amber-600">Paused</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}

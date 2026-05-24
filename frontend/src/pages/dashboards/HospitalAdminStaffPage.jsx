import { useEffect, useState } from 'react'
import { UserPlus, Users } from 'lucide-react'
import { adminAPI } from '@/api/admin'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Modal } from '@/components/common/Modal'
import { ROLE_LABELS } from '@/utils/constants'
import toast from 'react-hot-toast'

const STAFF_ROLES = [
  { value: 'RECEPTIONIST', label: 'Receptionist' },
  { value: 'NURSE', label: 'Nurse' },
  { value: 'LAB_TECHNICIAN', label: 'Lab Technician' },
  { value: 'PHARMACIST', label: 'Pharmacist' },
  { value: 'WARD_BOY', label: 'Ward Boy' },
  { value: 'DOCTOR', label: 'Doctor' },
  { value: 'SURGEON', label: 'Surgeon' },
]

const INITIAL_FORM = {
  fullName: '', email: '', password: '', phone: '', role: 'RECEPTIONIST',
  specialization: '', qualification: '', licenseNumber: '', consultationFee: '',
}

export const HospitalAdminStaffPage = () => {
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(INITIAL_FORM)
  const [regLoading, setRegLoading] = useState(false)
  const [filterRole, setFilterRole] = useState('')
  const [editMode, setEditMode] = useState(false)
  const [selectedStaffId, setSelectedStaffId] = useState(null)

  const fetchStaff = async () => {
    try {
      setLoading(true)
      const res = await adminAPI.getStaff()
      setStaff(res?.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load staff')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchStaff() }, [])

  const isDoctorRole = form.role === 'DOCTOR' || form.role === 'SURGEON'

  const handleSubmit = async () => {
    if (!form.fullName || !form.email || !form.phone || (!editMode && !form.password)) {
      toast.error(editMode ? 'Full name, email, and mobile number are required' : 'Full name, email, password, and mobile number are required')
      return
    }
    if (isDoctorRole && (!form.specialization || !form.licenseNumber)) {
      toast.error('Specialization and license number are required for doctors')
      return
    }

    setRegLoading(true)
    try {
      const payload = {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone, // Mobile number is mandatory for all staff
        role: form.role,
      }
      if (form.password) {
        payload.password = form.password
      }
      
      if (isDoctorRole) {
        payload.specialization = form.specialization
        payload.qualification = form.qualification || null
        payload.licenseNumber = form.licenseNumber
        payload.consultationFee = form.consultationFee ? parseFloat(form.consultationFee) : null
      }

      if (editMode) {
        await adminAPI.updateStaff(selectedStaffId, payload)
        toast.success(`${ROLE_LABELS[form.role] || form.role} updated successfully`)
      } else {
        await adminAPI.createStaff(payload)
        toast.success(`${ROLE_LABELS[form.role] || form.role} registered successfully`)
      }
      
      handleCloseModal()
      fetchStaff()
    } catch (err) {
      toast.error(err.message || (editMode ? 'Update failed' : 'Registration failed'))
    } finally {
      setRegLoading(false)
    }
  }

  const handleEdit = (staffMember) => {
    setEditMode(true)
    setSelectedStaffId(staffMember.id)
    setForm({
      fullName: staffMember.fullName || '',
      email: staffMember.email || '',
      password: '',
      phone: staffMember.phone || '',
      role: staffMember.role || 'RECEPTIONIST',
      specialization: staffMember.specialization || '',
      qualification: staffMember.qualification || '',
      licenseNumber: staffMember.licenseNumber || '',
      consultationFee: staffMember.consultationFee || '',
    })
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setForm(INITIAL_FORM)
    setEditMode(false)
    setSelectedStaffId(null)
  }

  const filteredStaff = filterRole
    ? staff.filter(s => s.role === filterRole)
    : staff

  if (loading) return <LoadingSpinner fullScreen />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Management"
        subtitle="Manage hospital staff accounts"
        actions={
          <button className="btn-primary flex items-center gap-1.5" onClick={() => setShowModal(true)}>
            <UserPlus size={15} />
            Register Staff
          </button>
        }
      />

      {error && <div className="card text-red-600 text-sm">{error}</div>}

      {/* Filter */}
      <div className="flex items-center gap-3">
        <select
          value={filterRole}
          onChange={e => setFilterRole(e.target.value)}
          className="input-field w-48"
        >
          <option value="">All Roles</option>
          {STAFF_ROLES.map(r => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
          <option value="ADMIN">Admin</option>
        </select>
        <span className="text-xs text-slate-500">{filteredStaff.length} staff member(s)</span>
      </div>

      {/* Staff Table */}
      <div className="panel">
        {filteredStaff.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th className="text-right">Actions</th></tr>
              </thead>
              <tbody>
                {filteredStaff.map(s => (
                  <tr key={s.id}>
                    <td className="font-medium text-slate-900">{s.fullName}</td>
                    <td className="text-slate-600">{s.email}</td>
                    <td className="text-slate-500">{s.phone || '—'}</td>
                    <td><StatusBadge status={s.role} label={ROLE_LABELS[s.role] || s.role} /></td>
                    <td className="text-right">
                      <button onClick={() => handleEdit(s)} className="text-blue-600 hover:text-blue-800 text-sm font-medium mr-3">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-500">No staff members found</p>
          </div>
        )}
      </div>

      {/* Register Staff Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editMode ? 'Edit Staff Details' : 'Register New Staff Member'}
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-secondary text-sm" onClick={handleCloseModal}>Cancel</button>
            <button className="btn-primary text-sm" onClick={handleSubmit} disabled={regLoading}>
              {regLoading ? 'Saving...' : (editMode ? 'Update Details' : 'Register')}
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={form.fullName}
              onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
              className="input-field"
              placeholder="Staff full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="input-field"
              placeholder="staff@hospital.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password {editMode ? '(Leave blank to keep current)' : '*'}</label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              className="input-field"
              placeholder={editMode ? 'New password (optional)' : 'Temporary password'}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mobile Number *</label>
            <input
              type="tel"
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              className="input-field"
              placeholder="Mobile number"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Role *</label>
            <select
              value={form.role}
              onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
              className="input-field"
            >
              {STAFF_ROLES.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {/* Doctor/Surgeon-specific fields */}
          {isDoctorRole && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Specialization *</label>
                <input
                  type="text"
                  value={form.specialization}
                  onChange={e => setForm(f => ({ ...f, specialization: e.target.value }))}
                  className="input-field"
                  placeholder="e.g. Cardiology"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Qualification</label>
                <input
                  type="text"
                  value={form.qualification}
                  onChange={e => setForm(f => ({ ...f, qualification: e.target.value }))}
                  className="input-field"
                  placeholder="e.g. MBBS, MD"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">License Number *</label>
                <input
                  type="text"
                  value={form.licenseNumber}
                  onChange={e => setForm(f => ({ ...f, licenseNumber: e.target.value }))}
                  className="input-field"
                  placeholder="Medical license #"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Consultation Fee (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.consultationFee}
                  onChange={e => setForm(f => ({ ...f, consultationFee: e.target.value }))}
                  className="input-field"
                  placeholder="500"
                />
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  )
}

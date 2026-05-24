import { useEffect, useMemo, useState } from 'react'
import { Calendar, Loader, DollarSign, AlertCircle, CheckCircle2, X } from 'lucide-react'
import { appointmentAPI } from '@/api/appointment'
import { billingAPI } from '@/api/billing'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { FilterBar } from '@/components/common/FilterBar'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/dashboard/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import toast from 'react-hot-toast'

export const ReceptionistDashboard = () => {
  const [appointments, setAppointments] = useState([])
  const [billingPending, setBillingPending] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [actionLoadingId, setActionLoadingId] = useState(null)

  // Bill generation modal state
  const [billModal, setBillModal] = useState({ open: false, appointment: null })
  const [billForm, setBillForm] = useState({
    consultationFee: '500',
    labCharges: '0',
    medicineCharges: '0',
    roomCharges: '0',
    description: '',
  })
  const [billSubmitting, setBillSubmitting] = useState(false)

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      const res = await appointmentAPI.getMy()
      setAppointments(res?.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  const fetchBillingPending = async () => {
    try {
      const res = await appointmentAPI.billingPending()
      setBillingPending(res?.data || [])
    } catch (err) {
      console.error('Failed to load billing pending:', err)
    }
  }

  useEffect(() => {
    fetchAppointments()
    fetchBillingPending()
  }, [])

  const filtered = useMemo(() => {
    if (!Array.isArray(appointments)) return []
    if (!statusFilter) return appointments
    return appointments.filter(a => a.status === statusFilter)
  }, [appointments, statusFilter])

  const handleConfirm = async (id) => {
    setActionLoadingId(id)
    try {
      await appointmentAPI.confirm(id)
      toast.success('Appointment confirmed')
      fetchAppointments()
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setActionLoadingId(null) }
  }

  const handleCancel = async (id) => {
    setActionLoadingId(id)
    try {
      await appointmentAPI.cancel(id)
      toast.success('Appointment cancelled')
      fetchAppointments()
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setActionLoadingId(null) }
  }

  const openBillModal = (appointment) => {
    setBillModal({ open: true, appointment })
    setBillForm({
      consultationFee: '500',
      labCharges: '0',
      medicineCharges: '0',
      roomCharges: '0',
      description: `Consultation - Dr. ${appointment.doctorName || 'N/A'}`,
    })
  }

  const closeBillModal = () => {
    setBillModal({ open: false, appointment: null })
  }

  const handleGenerateBill = async () => {
    const { appointment } = billModal
    if (!appointment) return

    setBillSubmitting(true)
    try {
      await billingAPI.generate({
        patientId: appointment.patientId,
        appointmentId: appointment.id,
        description: billForm.description || 'Hospital Bill',
        consultationFee: parseFloat(billForm.consultationFee) || 0,
        labCharges: parseFloat(billForm.labCharges) || 0,
        medicineCharges: parseFloat(billForm.medicineCharges) || 0,
        roomCharges: parseFloat(billForm.roomCharges) || 0,
      })
      toast.success(`Bill generated for ${appointment.patientName}`)
      closeBillModal()
      fetchBillingPending() // Refresh the billing pending list
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Failed to generate bill')
    } finally {
      setBillSubmitting(false)
    }
  }

  const totalBillAmount = () => {
    const c = parseFloat(billForm.consultationFee) || 0
    const l = parseFloat(billForm.labCharges) || 0
    const m = parseFloat(billForm.medicineCharges) || 0
    const r = parseFloat(billForm.roomCharges) || 0
    return (c + l + m + r).toFixed(2)
  }

  if (loading) return <LoadingSpinner fullScreen />

  const booked = appointments.filter(a => a.status === 'BOOKED').length
  const confirmed = appointments.filter(a => a.status === 'CONFIRMED').length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Receptionist Dashboard"
        subtitle="Confirm appointments, manage patient flow & generate bills"
        actions={<button onClick={() => { fetchAppointments(); fetchBillingPending() }} className="btn-secondary text-xs">Refresh</button>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Calendar} title="Total" value={appointments.length} color="primary" />
        <StatCard icon={Calendar} title="Needs Confirm" value={booked} color="warning" />
        <StatCard icon={Calendar} title="Confirmed" value={confirmed} color="green" />
        <StatCard icon={DollarSign} title="Billing Pending" value={billingPending.length} color="danger" />
      </div>

      {/* ========== BILLING PENDING SECTION ========== */}
      {billingPending.length > 0 && (
        <div className="panel border-l-4 border-l-red-500">
          <div className="panel-header">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <h3 className="font-semibold text-slate-900">Billing Pending — Completed Appointments</h3>
            <span className="ml-auto text-xs font-medium text-red-600 bg-red-50 px-2.5 py-1 rounded-full">
              {billingPending.length} patient{billingPending.length !== 1 ? 's' : ''} awaiting bill
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Patient Code</th>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Appointment Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {billingPending.map(a => (
                  <tr key={a.id} className="bg-red-50/30">
                    <td className="font-semibold text-slate-900">{a.patientName || '—'}</td>
                    <td className="text-slate-500 text-xs font-mono">{a.patientCode || '—'}</td>
                    <td>{a.doctorName || '—'}</td>
                    <td className="text-slate-500">{a.specialization || '—'}</td>
                    <td>{a.appointmentDateTime ? new Date(a.appointmentDateTime).toLocaleString() : '—'}</td>
                    <td>
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                        <DollarSign className="w-3 h-3" />
                        Billing Pending
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1"
                        onClick={() => openBillModal(a)}
                      >
                        <DollarSign className="w-3.5 h-3.5" />
                        Generate Bill
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========== APPOINTMENTS TABLE ========== */}
      <div className="panel">
        <div className="toolbar">
          <FilterBar
            filterOptions={[
              { label: 'All Statuses', value: '' },
              { label: 'Booked', value: 'BOOKED' },
              { label: 'Confirmed', value: 'CONFIRMED' },
              { label: 'Completed', value: 'COMPLETED' },
              { label: 'Cancelled', value: 'CANCELLED' }
            ]}
            currentFilter={statusFilter}
            onFilterChange={setStatusFilter}
          />
        </div>

        {error && <div className="px-5 py-3 text-red-600 text-sm">{error}</div>}

        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr><th>Patient</th><th>Doctor</th><th>Date & Time</th><th>Symptoms</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(a => {
                  const busy = actionLoadingId === a.id
                  return (
                    <tr key={a.id}>
                      <td className="font-medium text-slate-900">{a.patientName || '—'}</td>
                      <td>{a.doctorName || '—'}</td>
                      <td>{a.appointmentDateTime ? new Date(a.appointmentDateTime).toLocaleString() : '—'}</td>
                      <td className="text-slate-500">{a.symptoms || '—'}</td>
                      <td><StatusBadge status={a.status} /></td>
                      <td>
                        {a.status === 'BOOKED' ? (
                          <div className="flex gap-2">
                            <button className="btn-primary py-1 px-2.5 text-xs" onClick={() => handleConfirm(a.id)} disabled={busy}>
                              {busy ? <Loader className="w-3 h-3 animate-spin" /> : 'Confirm'}
                            </button>
                            <button className="btn-danger py-1 px-2.5 text-xs" onClick={() => handleCancel(a.id)} disabled={busy}>Cancel</button>
                          </div>
                        ) : <span className="text-slate-400 text-xs">—</span>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-slate-500 py-8 text-sm">No appointments found</p>
        )}
      </div>

      {/* ========== BILL GENERATION MODAL ========== */}
      {billModal.open && billModal.appointment && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md animate-in fade-in rounded-lg border border-slate-200 bg-white shadow-lg">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Generate Bill</h3>
                <p className="text-sm text-slate-500 mt-0.5">
                  Patient: <span className="font-medium text-slate-700">{billModal.appointment.patientName}</span>
                </p>
              </div>
              <button onClick={closeBillModal} className="text-slate-400 hover:text-slate-600 transition-colors p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 space-y-4">
              {/* Patient & Doctor Info */}
              <div className="bg-slate-50 rounded-lg p-3 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Doctor</span>
                  <span className="font-medium text-slate-700">{billModal.appointment.doctorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Specialization</span>
                  <span className="font-medium text-slate-700">{billModal.appointment.specialization || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Appointment Date</span>
                  <span className="font-medium text-slate-700">
                    {new Date(billModal.appointment.appointmentDateTime).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Bill Fields */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
                  <input
                    type="text"
                    className="input-field"
                    value={billForm.description}
                    onChange={e => setBillForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Bill description"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Consultation Fee (₹)</label>
                    <input
                      type="number" min="0" step="0.01"
                      className="input-field"
                      value={billForm.consultationFee}
                      onChange={e => setBillForm(f => ({ ...f, consultationFee: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Lab Charges (₹)</label>
                    <input
                      type="number" min="0" step="0.01"
                      className="input-field"
                      value={billForm.labCharges}
                      onChange={e => setBillForm(f => ({ ...f, labCharges: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Medicine Charges (₹)</label>
                    <input
                      type="number" min="0" step="0.01"
                      className="input-field"
                      value={billForm.medicineCharges}
                      onChange={e => setBillForm(f => ({ ...f, medicineCharges: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Room Charges (₹)</label>
                    <input
                      type="number" min="0" step="0.01"
                      className="input-field"
                      value={billForm.roomCharges}
                      onChange={e => setBillForm(f => ({ ...f, roomCharges: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Total */}
              <div className="bg-blue-50 rounded-lg p-3 flex items-center justify-between">
                <span className="text-sm font-medium text-blue-800">Total Amount</span>
                <span className="text-xl font-bold text-blue-900">₹{totalBillAmount()}</span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 flex gap-3 justify-end">
              <button onClick={closeBillModal} className="btn-secondary text-sm px-4 py-2">
                Cancel
              </button>
              <button
                onClick={handleGenerateBill}
                disabled={billSubmitting || parseFloat(totalBillAmount()) <= 0}
                className="btn-primary text-sm px-4 py-2 flex items-center gap-2"
              >
                {billSubmitting ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                Generate Bill
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

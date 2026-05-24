import { useEffect, useState } from 'react'
import { appointmentAPI } from '@/api/appointment'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Pagination } from '@/components/common/Pagination'
import { FilterBar } from '@/components/common/FilterBar'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import toast from 'react-hot-toast'

export const HospitalAdminAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [actionLoading, setActionLoading] = useState(null)

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      const params = { page, size: 10 }
      if (statusFilter) params.status = statusFilter
      const res = await appointmentAPI.filter(params)
      setAppointments(res?.data?.content || [])
      setTotalPages(res?.data?.totalPages || 0)
    } catch (err) {
      setError(err.message || 'Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAppointments() }, [page, statusFilter])

  const handleConfirm = async (id) => {
    setActionLoading(id)
    try {
      await appointmentAPI.confirm(id)
      toast.success('Appointment confirmed')
      fetchAppointments()
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setActionLoading(null) }
  }

  const handleCancel = async (id) => {
    setActionLoading(id)
    try {
      await appointmentAPI.cancel(id)
      toast.success('Appointment cancelled')
      fetchAppointments()
    } catch (err) { toast.error(err.message || 'Failed') }
    finally { setActionLoading(null) }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        subtitle="Manage appointment confirmations and status"
        actions={<button onClick={fetchAppointments} className="btn-secondary text-xs">Refresh</button>}
      />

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
            onFilterChange={(val) => { setStatusFilter(val); setPage(0); }}
          />
        </div>

        {error && <div className="px-5 py-3 text-red-600 text-sm">{error}</div>}

        {loading && page === 0 ? <div className="py-8"><LoadingSpinner /></div> : (
          <>
            {appointments.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr><th>Patient</th><th>Doctor</th><th>Date & Time</th><th>Priority</th><th>Status</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {appointments.map((a) => (
                        <tr key={a.id}>
                          <td className="font-medium text-slate-900">{a.patientName}</td>
                          <td>{a.doctorName}</td>
                          <td>{new Date(a.appointmentDateTime).toLocaleString()}</td>
                          <td><StatusBadge status={a.priority || 'LOW'} /></td>
                          <td><StatusBadge status={a.status} /></td>
                          <td>
                            {a.status === 'BOOKED' && (
                              <div className="flex gap-2">
                                <button className="btn-primary py-1 px-2.5 text-xs" onClick={() => handleConfirm(a.id)} disabled={actionLoading === a.id}>Confirm</button>
                                <button className="btn-danger py-1 px-2.5 text-xs" onClick={() => handleCancel(a.id)} disabled={actionLoading === a.id}>Cancel</button>
                              </div>
                            )}
                            {a.status === 'CONFIRMED' && (
                              <button className="btn-danger py-1 px-2.5 text-xs" onClick={() => handleCancel(a.id)} disabled={actionLoading === a.id}>Cancel</button>
                            )}
                            {(a.status === 'COMPLETED' || a.status === 'CANCELLED') && <span className="text-slate-400 text-xs">—</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
              </>
            ) : (
              <p className="text-center text-slate-500 py-8 text-sm">No appointments found</p>
            )}
          </>
        )}
      </div>
    </div>
  )
}

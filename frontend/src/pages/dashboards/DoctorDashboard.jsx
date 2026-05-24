import { useEffect, useState, useMemo } from 'react'
import { Calendar, Pill, FileText, User } from 'lucide-react'
import { appointmentAPI } from '@/api/appointment'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { FilterBar } from '@/components/common/FilterBar'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/dashboard/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Modal } from '@/components/common/Modal'
import { ConsultationModal } from '@/components/dashboard/ConsultationModal'
import { CriticalActionModal } from '@/components/dashboard/CriticalActionModal'
import { queueAPI } from '@/api/queue'
import { labAPI } from '@/api/lab'
import { connectRealtime } from '@/api/realtime'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'

const unwrapApiData = (response) => response?.data ?? response

export const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0])
  const { user, token } = useAuthStore()
  
  const [queueSession, setQueueSession] = useState(null)
  const [queueTokens, setQueueTokens] = useState([])
  const [labReports, setLabReports] = useState([])

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      const res = await appointmentAPI.getMy()
      setAppointments(res?.data || [])
      try {
        const labRes = await labAPI.getDoctorReports()
        setLabReports(labRes?.data || [])
      } catch (err) {
        setLabReports([])
      }
      
      // Fetch queue data if today
      const today = new Date().toISOString().split('T')[0]
      if (dateFilter === today) {
        try {
          const sessionRes = await queueAPI.getSession(user.id, today)
          const sessionData = unwrapApiData(sessionRes)
          if (sessionData?.id) {
            setQueueSession(sessionData)
            const tokensRes = await queueAPI.getSessionTokens(sessionData.id)
            const tokenData = unwrapApiData(tokensRes)
            setQueueTokens(Array.isArray(tokenData) ? tokenData : [])
          } else {
            setQueueSession(null)
            setQueueTokens([])
          }
        } catch (err) {
          setQueueSession(null)
          setQueueTokens([])
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAppointments() }, [dateFilter])
  
  // Real-time Queue Subscription for Doctor
  useEffect(() => {
    if (!queueSession?.id || !user?.id) return

    const disconnect = connectRealtime({
      token,
      userId: user.id,
      extraSubscriptions: [`/topic/queue.${queueSession.id}`],
      onMessage: (msg, dest) => {
        if (dest === `/topic/queue.${queueSession.id}`) {
          fetchAppointments()
        }
      }
    })

    return () => disconnect()
  }, [queueSession?.id, user?.id])

  const [admitModal, setAdmitModal] = useState({ open: false, appt: null })
  const [admitForm, setAdmitForm] = useState({ reason: '', notes: '' })
  const [admitLoading, setAdmitLoading] = useState(false)
  const [consultationModal, setConsultationModal] = useState({ open: false, appt: null })
  
  // Critical Care State
  const [criticalModalOpen, setCriticalModalOpen] = useState(false)
  const [selectedPatientId, setSelectedPatientId] = useState(null)

  const handleComplete = (appt) => {
    setConsultationModal({ open: true, appt })
  }

  const handleStartVideoCall = async (appointmentId) => {
    const toastId = toast.loading('Initializing secure video room...')
    try {
      const res = await appointmentAPI.joinVideo(appointmentId)
      if (res.data && res.data.videoMeetingLink) {
        toast.success('Secure video room joined!', { id: toastId })
        window.open(res.data.videoMeetingLink, '_blank')
      } else {
        toast.error('Could not retrieve video link', { id: toastId })
      }
    } catch (err) {
      toast.error(err.message || 'Failed to start video call', { id: toastId })
    }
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

  const handleAdmit = async () => {
    if (!admitForm.reason) {
      toast.error('Reason for admission is required')
      return
    }
    setAdmitLoading(true)
    try {
      await import('@/api/admission').then(m => m.admissionAPI.admit({
        patientId: admitModal.appt.patientId,
        reason: admitForm.reason,
        notes: admitForm.notes
      }))
      toast.success('Patient recommended for admission')
      setAdmitModal({ open: false, appt: null })
      setAdmitForm({ reason: '', notes: '' })
      handleComplete(admitModal.appt)
    } catch (err) {
      toast.error(err.message || 'Failed to admit patient')
    } finally {
      setAdmitLoading(false)
    }
  }

  const filteredAppointments = useMemo(() => {
    if (!dateFilter) return appointments
    return appointments.filter(a => {
      if (!a.appointmentDateTime) return false
      const apptDate = new Date(a.appointmentDateTime).toISOString().split('T')[0]
      return apptDate === dateFilter
    })
  }, [appointments, dateFilter])

  if (loading) return <LoadingSpinner fullScreen />

  const confirmed = filteredAppointments.filter(a => a.status === 'CONFIRMED')
  const booked = filteredAppointments.filter(a => a.status === 'BOOKED')
  const completed = filteredAppointments.filter(a => a.status === 'COMPLETED')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctor Dashboard"
        subtitle="Your appointments and patient queue"
        actions={
          <FilterBar dateFilter={dateFilter} onDateChange={setDateFilter} />
        }
      />

      {error && <div className="card text-red-600 text-sm">{error}</div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Calendar} title="Total" value={appointments.length} color="primary" />
        <StatCard icon={User} title="Awaiting" value={booked.length} color="warning" />
        <StatCard icon={Pill} title="Ready" value={confirmed.length} color="blue" />
        <StatCard icon={FileText} title="Completed" value={completed.length} color="green" />
      </div>

      {/* Live Queue Viewer (Today Only) */}
      {dateFilter === new Date().toISOString().split('T')[0] && queueSession ? (
        <div className="glass-card overflow-hidden border-t-4 border-t-indigo-500">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200/50 bg-gradient-to-r from-indigo-50/50 to-blue-50/50 px-5 py-4 backdrop-blur-md">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-indigo-900 flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                </span>
                Live Patient Queue (Active)
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">Monitoring dual-lane queues. Managed by Reception.</p>
            </div>
            <button onClick={fetchAppointments} className="btn-secondary text-xs py-1.5 px-3">Refresh Live View</button>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Up Next</h3>
              {queueTokens.filter(t => t.status === 'WAITING' || t.status === 'IN_PROGRESS').map((token, idx) => (
                <div key={token.id} className={`queue-token ${token.status === 'IN_PROGRESS' ? 'called' : 'waiting'} animate-in slide-in-from-right-4 fade-in duration-500 fill-mode-both`} style={{ animationDelay: `${idx * 100}ms` }}>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-extrabold text-slate-900 tracking-tight">#{token.tokenNumber} <span className="text-slate-400 font-normal mx-1">•</span> {token.patient?.user?.fullName || 'Walk-in'}</span>
                      <StatusBadge status={token.status} />
                    </div>
                    <div className="flex justify-between items-end mt-2">
                      <div className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                        <span className="inline-block w-2 h-2 rounded-full bg-slate-300"></span>
                        ETA: {token.estimatedWaitMinutes} mins | {token.type}
                      </div>
                      <div className="flex gap-2">
                        {token.appointment?.isVideo && (
                          <button className="btn-primary py-1 px-3 text-xs bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white font-bold shadow-none" onClick={() => handleStartVideoCall(token.appointment.id)}>🎥 Video Call</button>
                        )}
                        {token.status === 'WAITING' && (
                           <button className="btn-primary py-1 px-3 text-xs shadow-none" onClick={() => handleComplete(token.appointment)}>Call Next</button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {queueTokens.filter(t => t.status === 'WAITING' || t.status === 'IN_PROGRESS').length === 0 && (
                <div className="p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 text-center">
                  <p className="text-sm font-medium text-slate-500">Queue is currently empty.</p>
                </div>
              )}
            </div>
            <div className="space-y-3 opacity-60 grayscale">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Recent History</h3>
              {queueTokens.filter(t => t.status === 'COMPLETED' || t.status === 'NO_SHOW').slice(-5).map(token => (
                <div key={token.id} className="p-2 rounded border border-slate-200 bg-slate-50 text-xs flex justify-between">
                  <span>#{token.tokenNumber} - {token.patient?.user?.fullName || 'Walk-in'}</span>
                  <StatusBadge status={token.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="panel-header bg-transparent border-b border-slate-100">
            <h2 className="text-sm font-bold tracking-tight text-slate-800">Active Appointments (Confirmed)</h2>
            <button onClick={fetchAppointments} className="btn-secondary text-xs py-1.5 px-3">Refresh</button>
          </div>
          {confirmed.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr><th>Patient</th><th>Symptoms</th><th>Height</th><th>Weight</th><th>BP</th><th>Date & Time</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {confirmed.map(appt => (
                    <tr key={appt.id}>
                      <td className="font-medium text-slate-900">{appt.patientName}</td>
                      <td className="text-slate-500">{appt.symptoms || 'No symptoms noted'}</td>
                      <td>{appt.height ? `${appt.height} cm` : <span className="text-slate-400">—</span>}</td>
                      <td>{appt.weight ? `${appt.weight} kg` : <span className="text-slate-400">—</span>}</td>
                      <td>{appt.bloodPressure || <span className="text-slate-400">—</span>}</td>
                      <td>{new Date(appt.appointmentDateTime).toLocaleString()}</td>
                      <td>
                        <div className="flex flex-wrap gap-2">
                          <button className="btn-primary py-1 px-2.5 text-xs font-bold" onClick={() => handleComplete(appt)} disabled={actionLoading === appt.id}>Consultation</button>
                          {appt.isVideo && (
                            <button className="btn-primary py-1 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white font-bold" onClick={() => handleStartVideoCall(appt.id)}>
                              🎥 Join Video Call
                            </button>
                          )}
                          <button className="btn-secondary py-1 px-2.5 text-xs bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200" onClick={() => setAdmitModal({ open: true, appt })} disabled={actionLoading === appt.id}>Admit</button>
                          <button className="btn-secondary py-1 px-2.5 text-xs bg-red-50 text-red-700 hover:bg-red-100 border-red-200 font-bold" onClick={() => { setSelectedPatientId(appt.patientId); setCriticalModalOpen(true); }} disabled={actionLoading === appt.id}>🚨 Critical Action</button>
                          <button className="btn-danger py-1 px-2.5 text-xs" onClick={() => handleCancel(appt.id)} disabled={actionLoading === appt.id}>Cancel</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-slate-500 py-8 text-sm">No confirmed appointments found for this date.</p>
          )}
        </div>
      )}

      {/* Booked */}
      {booked.length > 0 && (
        <div className="glass-card overflow-hidden mt-6">
          <div className="panel-header bg-transparent border-b border-slate-100">
            <h2 className="text-sm font-bold tracking-tight text-slate-800">Booked (Awaiting Confirmation)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr><th>Patient</th><th>Symptoms</th><th>Priority</th><th>Date & Time</th><th>Status</th></tr>
              </thead>
              <tbody>
                {booked.map(appt => (
                  <tr key={appt.id}>
                    <td className="font-medium text-slate-900">{appt.patientName}</td>
                    <td className="text-slate-500">{appt.symptoms || 'No symptoms'}</td>
                    <td><StatusBadge status={appt.priority || 'LOW'} /></td>
                    <td>{new Date(appt.appointmentDateTime).toLocaleString()}</td>
                    <td><StatusBadge status={appt.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="glass-card overflow-hidden mt-6">
        <div className="panel-header bg-transparent border-b border-slate-100">
          <h2 className="text-sm font-bold tracking-tight text-slate-800">Completed Lab Reports</h2>
        </div>
        {labReports.filter(report => report.status === 'COMPLETED').length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr><th>Patient</th><th>Lab</th><th>Test</th><th>Completed</th><th>Report</th></tr>
              </thead>
              <tbody>
                {labReports.filter(report => report.status === 'COMPLETED').slice(0, 8).map(report => (
                  <tr key={report.id}>
                    <td className="font-medium text-slate-900">{report.patientName}</td>
                    <td>{report.labName || 'Hospital Lab'}</td>
                    <td>{report.testName}</td>
                    <td>{report.completedAt ? new Date(report.completedAt).toLocaleString() : '-'}</td>
                    <td>
                      {report.fileUrl ? (
                        <a className="btn-secondary py-1 px-2.5 text-xs" href={report.fileUrl} target="_blank" rel="noreferrer">Open PDF</a>
                      ) : (
                        <span className="text-xs text-slate-400">Pending file</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-slate-500 py-8 text-sm">No completed lab reports yet.</p>
        )}
      </div>

      {/* Admit Patient Modal */}
      <Modal
        isOpen={admitModal.open}
        onClose={() => setAdmitModal({ open: false, appt: null })}
        title="Recommend Patient Admission"
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-secondary text-sm" onClick={() => setAdmitModal({ open: false, appt: null })}>Cancel</button>
            <button className="btn-primary text-sm" onClick={handleAdmit} disabled={admitLoading}>
              {admitLoading ? 'Recommending...' : 'Recommend Admission'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="text-xs text-slate-500 bg-amber-50 text-amber-800 rounded-md p-3">
            <p><strong>Note:</strong> Recommending admission will notify the Ward Boy to assign a bed for <strong>{admitModal.appt?.patientName}</strong>.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Reason for Admission *</label>
            <input
              type="text"
              value={admitForm.reason}
              onChange={e => setAdmitForm(f => ({ ...f, reason: e.target.value }))}
              className="input-field"
              placeholder="e.g. Observation, Surgery..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Doctor Notes (optional)</label>
            <textarea
              rows={3}
              value={admitForm.notes}
              onChange={e => setAdmitForm(f => ({ ...f, notes: e.target.value }))}
              className="input-field"
              placeholder="Any specific care instructions..."
            />
          </div>
        </div>
      </Modal>

      {/* Consultation Modal */}
      {consultationModal.open && (
        <ConsultationModal
          isOpen={consultationModal.open}
          onClose={() => setConsultationModal({ open: false, appt: null })}
          appointment={consultationModal.appt}
          onComplete={fetchAppointments}
        />
      )}

      <CriticalActionModal 
        isOpen={criticalModalOpen}
        onClose={() => { setCriticalModalOpen(false); setSelectedPatientId(null); }}
        patientId={selectedPatientId}
        doctorId={user?.id}
      />
    </div>
  )
}

import { useEffect, useState, useMemo } from 'react'
import { Users, Bed, Activity, Calendar, Loader, Eye } from 'lucide-react'
import { admissionAPI } from '@/api/admission'
import { wardAPI } from '@/api/ward'
import { appointmentAPI } from '@/api/appointment'
import { patientAPI } from '@/api/patient'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/dashboard/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Modal } from '@/components/common/Modal'
import toast from 'react-hot-toast'

export const NurseDashboard = () => {
  const [admissions, setAdmissions] = useState([])
  const [wards, setWards] = useState([])
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionLoadingId, setActionLoadingId] = useState(null)
  const [activeTab, setActiveTab] = useState('appointments')

  // Vitals modal
  const [vitalsModal, setVitalsModal] = useState({ open: false, appointment: null })
  const [vitalsForm, setVitalsForm] = useState({
    height: '',
    weight: '',
    bloodPressure: '',
    oxygenLevel: '',
    pulseRate: '',
    temperature: '',
    medicalHistoryStatus: 'N/A',
    medicalHistoryNotes: '',
  })
  const [vitalsLoading, setVitalsLoading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [admRes, wardRes, apptRes, patientsRes] = await Promise.all([
        admissionAPI.getActive(),
        wardAPI.getAll(),
        appointmentAPI.getMy(),
        patientAPI.getAll(0, 100),
      ])
      setAdmissions(admRes?.data || [])
      setWards(wardRes?.data || [])
      setAppointments(apptRes?.data || [])
      setPatients(patientsRes?.data?.content || [])
    } catch (err) {
      setError(err.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async (id) => {
    setActionLoadingId(id)
    try {
      await appointmentAPI.confirm(id)
      toast.success('Appointment confirmed')
      fetchData()
    } catch (err) {
      toast.error(err.message || 'Failed to confirm')
    } finally {
      setActionLoadingId(null)
    }
  }

  const openVitalsModal = (appt) => {
    setVitalsForm({
      height: appt.height || '',
      weight: appt.weight || '',
      bloodPressure: appt.bloodPressure || '',
      oxygenLevel: appt.oxygenLevel || '',
      pulseRate: appt.pulseRate || '',
      temperature: appt.temperature || '',
      medicalHistoryStatus: appt.patientPreviousMedicalHistory && appt.patientPreviousMedicalHistory !== 'N/A' ? 'AVAILABLE' : 'N/A',
      medicalHistoryNotes: appt.patientPreviousMedicalHistory && appt.patientPreviousMedicalHistory !== 'N/A'
        ? appt.patientPreviousMedicalHistory
        : '',
    })
    setVitalsModal({ open: true, appointment: appt })
  }

  const handleRecordVitals = async () => {
    if (!vitalsModal.appointment) return
    setVitalsLoading(true)
    try {
      await appointmentAPI.recordVitals(vitalsModal.appointment.id, {
        height: vitalsForm.height ? parseFloat(vitalsForm.height) : null,
        weight: vitalsForm.weight ? parseFloat(vitalsForm.weight) : null,
        bloodPressure: vitalsForm.bloodPressure || null,
        oxygenLevel: vitalsForm.oxygenLevel ? parseInt(vitalsForm.oxygenLevel, 10) : null,
        pulseRate: vitalsForm.pulseRate ? parseInt(vitalsForm.pulseRate, 10) : null,
        temperature: vitalsForm.temperature ? parseFloat(vitalsForm.temperature) : null,
        medicalHistoryStatus: vitalsForm.medicalHistoryStatus,
        medicalHistoryNotes: vitalsForm.medicalHistoryNotes || null,
      })
      toast.success('Vitals recorded successfully')
      setVitalsModal({ open: false, appointment: null })
      fetchData()
    } catch (err) {
      toast.error(err.message || 'Failed to record vitals')
    } finally {
      setVitalsLoading(false)
    }
  }

  // Helper function to get vitals and consultation status for a patient
  const getPatientVitalsStatus = (patientId) => {
    const patientAppointments = appointments.filter(a => a.patientId === patientId)
    if (patientAppointments.length === 0) return { hasVitals: false, isConsultationCompleted: false, appointment: null }
    
    const latestAppt = patientAppointments[patientAppointments.length - 1]
    const hasVitals = !!(latestAppt.height || latestAppt.weight || latestAppt.bloodPressure || latestAppt.oxygenLevel || latestAppt.pulseRate || latestAppt.temperature)
    const isConsultationCompleted = latestAppt.status === 'COMPLETED'
    
    return { hasVitals, isConsultationCompleted, appointment: latestAppt }
  }

  const handleRecordVitalsForPatient = (patientId) => {
    const status = getPatientVitalsStatus(patientId)
    if (status.appointment) {
      openVitalsModal(status.appointment)
    }
  }

  const handleGoForConsultation = (appointment) => {
    toast.info('Directing to consultation with doctor...')
    // This would navigate to consultation page or open consultation modal
  }

  if (loading) return <LoadingSpinner fullScreen />
  if (error) return <div className="card text-red-600 text-center py-8">{error}</div>

  const totalBeds = wards.reduce((s, w) => s + (w.totalBeds || 0), 0)
  const availBeds = wards.reduce((s, w) => s + (w.availableBeds || 0), 0)
  const bookedAppointments = appointments.filter(a => a.status === 'BOOKED')
  const confirmedAppointments = appointments.filter(a => a.status === 'CONFIRMED')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nurse Dashboard"
        subtitle="Confirm appointments, record vitals, and monitor admissions"
        actions={<button onClick={fetchData} className="btn-secondary text-xs">Refresh</button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Calendar} title="Awaiting Confirm" value={bookedAppointments.length} color="warning" />
        <StatCard icon={Calendar} title="Ready for Vitals" value={confirmedAppointments.length} color="blue" />
        <StatCard icon={Bed} title="Available Beds" value={`${availBeds} / ${totalBeds}`} color="green" />
        <StatCard icon={Activity} title="Active Admissions" value={admissions.length} color="orange" />
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('appointments')}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'appointments'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Appointments
        </button>
        <button
          onClick={() => setActiveTab('patients')}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'patients'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Patients
        </button>
        <button
          onClick={() => setActiveTab('admissions')}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'admissions'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Admissions
        </button>
      </div>

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <>
          {/* Appointments Awaiting Confirmation */}
          {bookedAppointments.length > 0 && (
            <div className="panel">
              <div className="panel-header">
                <h2 className="text-sm font-semibold text-slate-900">Appointments Awaiting Confirmation</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr><th>Patient</th><th>Doctor</th><th>Date & Time</th><th>Symptoms</th><th>Priority</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {bookedAppointments.map(a => {
                      const busy = actionLoadingId === a.id
                      return (
                        <tr key={a.id}>
                          <td className="font-medium text-slate-900">{a.patientName}</td>
                          <td>{a.doctorName}</td>
                          <td>{a.appointmentDateTime ? new Date(a.appointmentDateTime).toLocaleString() : '—'}</td>
                          <td className="text-slate-500">{a.symptoms || '—'}</td>
                          <td><StatusBadge status={a.priority || 'MEDIUM'} /></td>
                          <td>
                            <button
                              className="btn-primary py-1 px-2.5 text-xs"
                              onClick={() => handleConfirm(a.id)}
                              disabled={busy}
                            >
                              {busy ? <Loader className="w-3 h-3 animate-spin" /> : 'Confirm'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Confirmed — Record Vitals */}
          {confirmedAppointments.length > 0 && (
            <div className="panel">
              <div className="panel-header">
                <h2 className="text-sm font-semibold text-slate-900">Confirmed — Record Vitals</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr><th>Patient</th><th>Doctor</th><th>Date & Time</th><th>BP</th><th>O2</th><th>Pulse</th><th>Temp</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {confirmedAppointments.map(a => (
                      <tr key={a.id}>
                        <td className="font-medium text-slate-900">{a.patientName}</td>
                        <td>{a.doctorName}</td>
                        <td>{a.appointmentDateTime ? new Date(a.appointmentDateTime).toLocaleString() : '—'}</td>
                        <td>{a.bloodPressure || <span className="text-slate-400">—</span>}</td>
                        <td>{a.oxygenLevel ? `${a.oxygenLevel}%` : <span className="text-slate-400">—</span>}</td>
                        <td>{a.pulseRate ? `${a.pulseRate}/min` : <span className="text-slate-400">—</span>}</td>
                        <td>{a.temperature ? `${a.temperature} F` : <span className="text-slate-400">—</span>}</td>
                        <td>
                          <button
                            className="btn-primary py-1 px-2.5 text-xs"
                            onClick={() => openVitalsModal(a)}
                          >
                            {a.height || a.weight || a.bloodPressure || a.oxygenLevel || a.pulseRate || a.temperature ? 'Update Vitals' : 'Record Vitals'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {bookedAppointments.length === 0 && confirmedAppointments.length === 0 && (
            <div className="panel text-center py-12">
              <p className="text-slate-500 text-sm">No appointments to manage</p>
            </div>
          )}
        </>
      )}

      {/* Patients Tab */}
      {activeTab === 'patients' && (
        <div className="panel">
          <div className="panel-header">
            <h2 className="text-sm font-semibold text-slate-900">Patients List</h2>
          </div>
          {patients.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Name</th>
                    <th>Mobile No</th>
                    <th>Email</th>
                    <th>Gender</th>
                    <th>Blood Group</th>
                    <th>Registration Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map(p => {
                    const status = getPatientVitalsStatus(p.id)
                    return (
                      <tr key={p.id}>
                        <td className="font-medium text-slate-900">{p.patientCode || p.id}</td>
                        <td className="font-medium text-slate-900">{p.fullName}</td>
                        <td className="text-slate-600">{p.phone || '—'}</td>
                        <td className="text-slate-600">{p.email || '—'}</td>
                        <td className="text-slate-600">{p.gender || '—'}</td>
                        <td className="text-slate-600">{p.bloodGroup || '—'}</td>
                        <td className="text-slate-600">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}</td>
                        <td>
                          {!status.hasVitals ? (
                            <button
                              className="btn-primary py-1 px-2.5 text-xs"
                              onClick={() => handleRecordVitalsForPatient(p.id)}
                            >
                              Record Vitals
                            </button>
                          ) : !status.isConsultationCompleted ? (
                            <button
                              className="btn-secondary py-1 px-2.5 text-xs"
                              onClick={() => handleGoForConsultation(status.appointment)}
                            >
                              Go for Consultation
                            </button>
                          ) : (
                            <button
                              className="btn-secondary py-1 px-2.5 text-xs flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" />
                              View Details
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No patients found</p>
            </div>
          )}
        </div>
      )}

      {/* Admissions Tab */}
      {activeTab === 'admissions' && (
        <div className="panel">
          <div className="panel-header">
            <h2 className="text-sm font-semibold text-slate-900">Current Admissions</h2>
          </div>
          {admissions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr><th>Patient</th><th>Doctor</th><th>Ward</th><th>Bed</th><th>Admitted On</th><th>Reason</th></tr>
                </thead>
                <tbody>
                  {admissions.map(a => (
                    <tr key={a.id}>
                      <td className="font-medium text-slate-900">{a.patientName}</td>
                      <td>{a.doctorName}</td>
                      <td>{a.wardNumber} ({a.wardType})</td>
                      <td>{a.bedNumber}</td>
                      <td>{a.admissionDate ? new Date(a.admissionDate).toLocaleDateString() : '—'}</td>
                      <td className="text-slate-500">{a.reason || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-slate-500 py-8 text-sm">No active admissions</p>
          )}
        </div>
      )}

      {/* Record Vitals Modal */}
      <Modal
        isOpen={vitalsModal.open}
        onClose={() => setVitalsModal({ open: false, appointment: null })}
        title={`Record Vitals — ${vitalsModal.appointment?.patientName || ''}`}
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-secondary text-sm" onClick={() => setVitalsModal({ open: false, appointment: null })}>Cancel</button>
            <button className="btn-primary text-sm" onClick={handleRecordVitals} disabled={vitalsLoading}>
              {vitalsLoading ? 'Saving...' : 'Save Vitals'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Height (cm)</label>
            <input
              type="number"
              step="0.1"
              value={vitalsForm.height}
              onChange={e => setVitalsForm(f => ({ ...f, height: e.target.value }))}
              className="input-field"
              placeholder="e.g. 170.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              value={vitalsForm.weight}
              onChange={e => setVitalsForm(f => ({ ...f, weight: e.target.value }))}
              className="input-field"
              placeholder="e.g. 72.3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Blood Pressure</label>
            <input
              type="text"
              value={vitalsForm.bloodPressure}
              onChange={e => setVitalsForm(f => ({ ...f, bloodPressure: e.target.value }))}
              className="input-field"
              placeholder="e.g. 120/80"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">O2 Level (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={vitalsForm.oxygenLevel}
              onChange={e => setVitalsForm(f => ({ ...f, oxygenLevel: e.target.value }))}
              className="input-field"
              placeholder="e.g. 98"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Pulse Rate (/min)</label>
            <input
              type="number"
              value={vitalsForm.pulseRate}
              onChange={e => setVitalsForm(f => ({ ...f, pulseRate: e.target.value }))}
              className="input-field"
              placeholder="e.g. 76"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Temperature (F)</label>
            <input
              type="number"
              step="0.1"
              value={vitalsForm.temperature}
              onChange={e => setVitalsForm(f => ({ ...f, temperature: e.target.value }))}
              className="input-field"
              placeholder="e.g. 98.6"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Medical History</label>
            <select
              value={vitalsForm.medicalHistoryStatus}
              onChange={e => setVitalsForm(f => ({ ...f, medicalHistoryStatus: e.target.value }))}
              className="input-field"
            >
              <option value="N/A">N/A</option>
              <option value="AVAILABLE">Available</option>
            </select>
          </div>
          {vitalsForm.medicalHistoryStatus === 'AVAILABLE' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Medical History Notes</label>
              <textarea
                value={vitalsForm.medicalHistoryNotes}
                onChange={e => setVitalsForm(f => ({ ...f, medicalHistoryNotes: e.target.value }))}
                className="input-field min-h-24"
                placeholder="Allergies, current conditions, previous history"
              />
            </div>
          )}
          {vitalsModal.appointment && (
            <div className="text-xs text-slate-500 bg-slate-50 rounded-md p-3 space-y-1">
              <p><strong>Doctor:</strong> {vitalsModal.appointment.doctorName}</p>
              <p><strong>Appointment:</strong> {new Date(vitalsModal.appointment.appointmentDateTime).toLocaleString()}</p>
              {vitalsModal.appointment.symptoms && <p><strong>Symptoms:</strong> {vitalsModal.appointment.symptoms}</p>}
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}

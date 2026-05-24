import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { patientAPI } from '@/api/patient'
import { TableSkeleton } from '@/components/common/Skeleton'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { Modal } from '@/components/common/Modal'
import { useDebounce } from '@/hooks/useDebounce'
import { useAuthStore } from '@/store/authStore'
import { QUERY_KEYS } from '@/api/queryKeys'
import { USER_ROLES, GENDER } from '@/utils/constants'
import { Activity, Search, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'

export const HospitalAdminPatientsPage = () => {
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedSearch = useDebounce(searchTerm, 500)
  const [selectedPatient, setSelectedPatient] = useState(null)

  // Register patient modal
  const [showRegModal, setShowRegModal] = useState(false)
  const [regForm, setRegForm] = useState({ fullName: '', phone: '', gender: '', age: '' })
  const [regLoading, setRegLoading] = useState(false)
  const [vitalsModal, setVitalsModal] = useState({ open: false, patient: null })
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

  const canRegister = user?.role === USER_ROLES.RECEPTIONIST || user?.role === USER_ROLES.NURSE
  const canRecordVitals = user?.role === USER_ROLES.NURSE

  // React Query for optimized API calls, caching, and deduplication
  const { data, isLoading, error, isPlaceholderData, refetch } = useQuery({
    queryKey: [QUERY_KEYS.PATIENT_PROFILE, page, debouncedSearch],
    queryFn: async () => {
      const res = await patientAPI.getAll(page, 10, debouncedSearch)
      return res?.data || { content: [], totalPages: 0 }
    },
    placeholderData: (previousData) => previousData, // Keeps old data visible while fetching new page
    staleTime: 5000,
  })

  const patients = data?.content || []
  const totalPages = data?.totalPages || 0

  const {
    data: patientDetails,
    isFetching: isDetailsLoading,
    error: detailsError,
  } = useQuery({
    queryKey: [QUERY_KEYS.PATIENT_PROFILE, 'details', selectedPatient?.id],
    queryFn: async () => {
      const res = await patientAPI.getById(selectedPatient.id)
      return res?.data
    },
    enabled: Boolean(selectedPatient?.id),
    staleTime: 5000,
  })

  const activePatient = patientDetails || selectedPatient
  const displayValue = (value) => value || 'Not provided'
  const formatDate = (date) => date ? new Date(date).toLocaleDateString() : 'Not provided'

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
    setPage(0)
  }

  const handleRegister = async () => {
    if (!regForm.fullName) {
      toast.error('Full name is required')
      return
    }
    setRegLoading(true)
    try {
      await patientAPI.quickRegister({
        fullName: regForm.fullName,
        phone: regForm.phone || null,
        gender: regForm.gender || null,
        age: regForm.age ? parseInt(regForm.age, 10) : null,
      })
      toast.success('Patient registered successfully')
      setShowRegModal(false)
      setRegForm({ fullName: '', phone: '', gender: '', age: '' })
      setPage(0)
      setSearchTerm('')
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PATIENT_PROFILE] })
    } catch (err) {
      toast.error(err.message || 'Registration failed')
    } finally {
      setRegLoading(false)
    }
  }

  const emptyVitalsForm = {
    height: '',
    weight: '',
    bloodPressure: '',
    oxygenLevel: '',
    pulseRate: '',
    temperature: '',
    medicalHistoryStatus: 'N/A',
    medicalHistoryNotes: '',
  }

  const openVitalsModal = async (patient) => {
    setVitalsModal({ open: true, patient })
    setVitalsForm({
      ...emptyVitalsForm,
      medicalHistoryStatus: patient.previousMedicalHistory && patient.previousMedicalHistory !== 'N/A' ? 'AVAILABLE' : 'N/A',
      medicalHistoryNotes: patient.previousMedicalHistory && patient.previousMedicalHistory !== 'N/A'
        ? patient.previousMedicalHistory
        : '',
    })

    try {
      const res = await patientAPI.getVitals(patient.id)
      const vitals = res?.data || []
      const nextForm = { ...emptyVitalsForm }
      vitals.forEach(v => {
        if (v.metric === 'HEIGHT' && !nextForm.height) nextForm.height = v.value
        if (v.metric === 'WEIGHT' && !nextForm.weight) nextForm.weight = v.value
        if (v.metric === 'BLOOD_PRESSURE' && !nextForm.bloodPressure) nextForm.bloodPressure = v.value
        if ((v.metric === 'OXYGEN_LEVEL' || v.metric === 'OXYGEN_SATURATION') && !nextForm.oxygenLevel) nextForm.oxygenLevel = v.value
        if ((v.metric === 'PULSE_RATE' || v.metric === 'HEART_RATE') && !nextForm.pulseRate) nextForm.pulseRate = v.value
        if (v.metric === 'TEMPERATURE' && !nextForm.temperature) nextForm.temperature = v.value
      })
      nextForm.medicalHistoryStatus = patient.previousMedicalHistory && patient.previousMedicalHistory !== 'N/A' ? 'AVAILABLE' : 'N/A'
      nextForm.medicalHistoryNotes = patient.previousMedicalHistory && patient.previousMedicalHistory !== 'N/A'
        ? patient.previousMedicalHistory
        : ''
      setVitalsForm(nextForm)
    } catch (err) {
      toast.error(err.message || 'Could not load previous vitals')
    }
  }

  const handleRecordVitals = async () => {
    if (!vitalsModal.patient) return
    setVitalsLoading(true)
    try {
      await patientAPI.recordVitals(vitalsModal.patient.id, {
        height: vitalsForm.height ? parseFloat(vitalsForm.height) : null,
        weight: vitalsForm.weight ? parseFloat(vitalsForm.weight) : null,
        bloodPressure: vitalsForm.bloodPressure || null,
        oxygenLevel: vitalsForm.oxygenLevel ? parseInt(vitalsForm.oxygenLevel, 10) : null,
        pulseRate: vitalsForm.pulseRate ? parseInt(vitalsForm.pulseRate, 10) : null,
        temperature: vitalsForm.temperature ? parseFloat(vitalsForm.temperature) : null,
        medicalHistoryStatus: vitalsForm.medicalHistoryStatus,
        medicalHistoryNotes: vitalsForm.medicalHistoryNotes || null,
      })
      toast.success('Vitals saved successfully')
      setVitalsModal({ open: false, patient: null })
      refetch()
    } catch (err) {
      toast.error(err.message || 'Failed to save vitals')
    } finally {
      setVitalsLoading(false)
    }
  }

  if (error) return (
    <div className="card border-red-200 text-red-600 text-center py-8">
      <p className="font-semibold">Error Loading Patients</p>
      <p className="text-sm mt-1">{error.message || 'Please check your connection.'}</p>
    </div>
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patients"
        subtitle="Manage hospital patient records"
        actions={canRegister && (
          <button className="btn-primary flex items-center gap-1.5" onClick={() => setShowRegModal(true)}>
            <UserPlus size={15} />
            Register Patient
          </button>
        )}
      />

      <div className="flex flex-col gap-3 glass-card p-4">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-500 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name, email, or patient code..."
            className="input-premium pl-11 text-base"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {isLoading && !isPlaceholderData ? (
          <div className="p-6">
            <TableSkeleton rows={8} cols={6} />
          </div>
        ) : patients.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Gender</th>
                  <th>Blood</th>
                  <th>Registered</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={isPlaceholderData ? 'opacity-50' : ''}>
                {patients.map((p, idx) => (
                  <tr key={p.id} className="animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both" style={{ animationDelay: `${idx * 50}ms` }}>
                    <td className="font-semibold text-slate-900">{p.fullName}</td>
                    <td>
                      <div className="text-sm font-medium text-slate-700">{p.email}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{p.phone || 'No phone'}</div>
                    </td>
                    <td><span className="badge bg-slate-100 text-slate-600 border border-slate-200">{p.gender || '—'}</span></td>
                    <td className="font-medium text-rose-600">{p.bloodGroup || '—'}</td>
                    <td className="text-slate-500 font-medium">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}</td>
                    <td className="text-right">
                      {canRecordVitals && (
                        <button
                          type="button"
                          className="btn-primary py-1.5 px-3 text-xs mr-2 inline-flex items-center gap-1"
                          onClick={() => openVitalsModal(p)}
                        >
                          <Activity size={13} />
                          Vitals
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-secondary py-1.5 px-3 text-xs"
                        onClick={() => setSelectedPatient(p)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  Page <span className="font-medium">{page + 1}</span> of <span className="font-medium">{totalPages}</span>
                </p>
                <div className="flex gap-2">
                  <button 
                    className="btn-secondary py-1.5 px-3 text-xs" 
                    disabled={page === 0 || isLoading} 
                    onClick={() => setPage(p => p - 1)}
                  >
                    Previous
                  </button>
                  <button 
                    className="btn-secondary py-1.5 px-3 text-xs" 
                    disabled={page >= totalPages - 1 || isLoading} 
                    onClick={() => setPage(p => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <EmptyState 
            title="No patients found" 
            message={searchTerm ? `No results for "${searchTerm}"` : "The hospital has no registered patients yet."}
          />
        )}
      </div>

      {/* Register Patient Modal */}
      <Modal
        isOpen={showRegModal}
        onClose={() => setShowRegModal(false)}
        title="Register New Patient"
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-secondary text-sm" onClick={() => setShowRegModal(false)}>Cancel</button>
            <button className="btn-primary text-sm" onClick={handleRegister} disabled={regLoading}>
              {regLoading ? 'Registering...' : 'Register Patient'}
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={regForm.fullName}
              onChange={e => setRegForm(f => ({ ...f, fullName: e.target.value }))}
              className="input-field"
              placeholder="Patient full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
            <input
              type="tel"
              value={regForm.phone}
              onChange={e => setRegForm(f => ({ ...f, phone: e.target.value }))}
              className="input-field"
              placeholder="Phone number"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
            <input
              type="number"
              min="0"
              max="130"
              value={regForm.age}
              onChange={e => setRegForm(f => ({ ...f, age: e.target.value }))}
              className="input-field"
              placeholder="Patient age"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
            <select
              value={regForm.gender}
              onChange={e => setRegForm(f => ({ ...f, gender: e.target.value }))}
              className="input-field"
            >
              <option value="">Select gender</option>
              {Object.entries(GENDER).map(([key, val]) => (
                <option key={key} value={val}>{key.charAt(0) + key.slice(1).toLowerCase()}</option>
              ))}
            </select>
          </div>
        </div>
      </Modal>

      {/* Patient Vitals Modal */}
      <Modal
        isOpen={vitalsModal.open}
        onClose={() => setVitalsModal({ open: false, patient: null })}
        title={`Record Vitals - ${vitalsModal.patient?.fullName || ''}`}
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-secondary text-sm" onClick={() => setVitalsModal({ open: false, patient: null })}>Cancel</button>
            <button className="btn-primary text-sm" onClick={handleRecordVitals} disabled={vitalsLoading}>
              {vitalsLoading ? 'Saving...' : 'Save Vitals'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <VitalsInput label="Height (cm)" value={vitalsForm.height} onChange={value => setVitalsForm(f => ({ ...f, height: value }))} placeholder="170.5" />
            <VitalsInput label="Weight (kg)" value={vitalsForm.weight} onChange={value => setVitalsForm(f => ({ ...f, weight: value }))} placeholder="72.3" />
            <VitalsInput label="Blood Pressure" type="text" value={vitalsForm.bloodPressure} onChange={value => setVitalsForm(f => ({ ...f, bloodPressure: value }))} placeholder="120/80" />
            <VitalsInput label="O2 Level (%)" value={vitalsForm.oxygenLevel} onChange={value => setVitalsForm(f => ({ ...f, oxygenLevel: value }))} placeholder="98" />
            <VitalsInput label="Pulse Rate (/min)" value={vitalsForm.pulseRate} onChange={value => setVitalsForm(f => ({ ...f, pulseRate: value }))} placeholder="76" />
            <VitalsInput label="Temperature (F)" value={vitalsForm.temperature} onChange={value => setVitalsForm(f => ({ ...f, temperature: value }))} placeholder="98.6" />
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
        </div>
      </Modal>

      {/* Patient Details Modal */}
      <Modal
        isOpen={Boolean(selectedPatient)}
        onClose={() => setSelectedPatient(null)}
        title="Patient Details"
        size="2xl"
        footer={
          <div className="flex justify-end">
            <button className="btn-secondary text-sm" onClick={() => setSelectedPatient(null)}>Close</button>
          </div>
        }
      >
        {activePatient && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50/50 p-5 shadow-inner">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xl font-bold text-white shadow-md">
                    {activePatient.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">{activePatient.fullName}</h3>
                    <p className="text-sm font-medium text-slate-500">{displayValue(activePatient.email)}</p>
                  </div>
                </div>
                <span className="badge bg-white text-indigo-700 border border-indigo-200 shadow-sm px-3 py-1.5 text-sm font-bold">
                  {displayValue(activePatient.patientCode)}
                </span>
              </div>
            </div>

            {isDetailsLoading && (
              <p className="text-sm text-slate-500">Refreshing patient details...</p>
            )}

            {detailsError && (
              <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
                Showing table data because full details could not be loaded.
              </div>
            )}

            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailItem label="Phone" value={displayValue(activePatient.phone)} />
              <DetailItem label="Gender" value={displayValue(activePatient.gender)} />
              <DetailItem label="Blood Group" value={displayValue(activePatient.bloodGroup)} />
              <DetailItem label="Date of Birth" value={formatDate(activePatient.dateOfBirth)} />
              <DetailItem label="Registered" value={formatDate(activePatient.createdAt)} />
              <DetailItem label="Emergency Contact" value={displayValue(activePatient.emergencyContact)} />
              <DetailItem label="Address" value={displayValue(activePatient.address)} className="sm:col-span-2" />
              <DetailItem label="Allergies" value={displayValue(activePatient.allergies)} className="sm:col-span-2" />
              <DetailItem label="Previous Medical History" value={displayValue(activePatient.previousMedicalHistory)} className="sm:col-span-2" />
              <DetailItem label="Existing Diseases" value={displayValue(activePatient.existingDiseases)} className="sm:col-span-2" />
            </dl>
          </div>
        )}
      </Modal>
    </div>
  )
}

const DetailItem = ({ label, value, className = '' }) => (
  <div className={className}>
    <dt className="text-xs font-semibold uppercase text-slate-500">{label}</dt>
    <dd className="mt-1 break-words text-sm text-slate-800">{value}</dd>
  </div>
)

const VitalsInput = ({ label, value, onChange, placeholder, type = 'number' }) => (
  <div>
    <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
    <input
      type={type}
      step={type === 'number' ? '0.1' : undefined}
      value={value}
      onChange={e => onChange(e.target.value)}
      className="input-field"
      placeholder={placeholder}
    />
  </div>
)

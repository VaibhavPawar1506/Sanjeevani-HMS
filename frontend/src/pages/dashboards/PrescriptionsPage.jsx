import { useMemo, useState } from 'react'
import { Search, FlaskConical } from 'lucide-react'
import { prescriptionAPI } from '@/api/prescription'
import { labAPI } from '@/api/lab'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { Table } from '@/components/ui/Table'
import { Modal } from '@/components/common/Modal'
import { useAuthStore } from '@/store/authStore'
import { STANDARD_LAB_TESTS, USER_ROLES } from '@/utils/constants'
import toast from 'react-hot-toast'

export const PrescriptionsPage = () => {
  const { user } = useAuthStore()
  const [patientId, setPatientId] = useState('')
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Lab test ordering (Doctor/Surgeon only)
  const [labModal, setLabModal] = useState(false)
  const [labPatientId, setLabPatientId] = useState('')
  const [selectedTests, setSelectedTests] = useState([])
  const [labTestSearch, setLabTestSearch] = useState('')
  const [labLoading, setLabLoading] = useState(false)

  const isDoctor = user?.role === USER_ROLES.DOCTOR || user?.role === USER_ROLES.SURGEON

  const search = async (event) => {
    event.preventDefault()
    if (!patientId.trim()) return
    try {
      setLoading(true)
      setError(null)
      const res = await prescriptionAPI.getByPatient(patientId.trim())
      setPrescriptions(res?.data || [])
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Patient not found. Please check the patient code and try again.')
      } else {
        setError(err.response?.data?.message || err.message || 'Failed to load prescriptions')
      }
    } finally {
      setLoading(false)
    }
  }

  const rows = useMemo(() => {
    return prescriptions.flatMap((prescription) => {
      const items = prescription.items?.length ? prescription.items : [{}]
      return items.map((item, index) => ({
        id: `${prescription.id}-${item.medicineName || index}`,
        patientName: prescription.patientName,
        doctorName: prescription.doctorName,
        createdAt: prescription.createdAt,
        medicineName: item.medicineName || '-',
        dosage: item.dosage || '-',
        frequency: item.frequency || '-',
        duration: item.durationDays ? `${item.durationDays} days` : (item.duration || '-'),
      }))
    })
  }, [prescriptions])

  // Lab test ordering
  const filteredLabTests = useMemo(() => {
    if (!labTestSearch) return STANDARD_LAB_TESTS
    return STANDARD_LAB_TESTS.filter(t => t.toLowerCase().includes(labTestSearch.toLowerCase()))
  }, [labTestSearch])

  const toggleTest = (test) => {
    setSelectedTests(prev =>
      prev.includes(test) ? prev.filter(t => t !== test) : [...prev, test]
    )
  }

  const handleRequestLabTests = async () => {
    if (!labPatientId || selectedTests.length === 0) {
      toast.error('Please enter a Patient ID and select at least one test')
      return
    }
    setLabLoading(true)
    try {
      await labAPI.requestTest({ patientId: labPatientId.trim(), testNames: selectedTests })
      toast.success(`${selectedTests.length} lab test(s) requested successfully`)
      setLabModal(false)
      setSelectedTests([])
      setLabPatientId('')
      setLabTestSearch('')
    } catch (err) {
      if (err.response?.status === 404) {
        toast.error('Patient not found. Please check the patient code.')
      } else {
        toast.error(err.response?.data?.message || err.message || 'Failed to request lab tests')
      }
    } finally {
      setLabLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescriptions"
        subtitle="Review prescription history by patient record"
        actions={isDoctor && (
          <button className="btn-primary flex items-center gap-1.5" onClick={() => setLabModal(true)}>
            <FlaskConical size={15} />
            Request Lab Test
          </button>
        )}
      />

      <form onSubmit={search} className="form-panel flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="sm:w-48">
          <label htmlFor="patient-id" className="mb-1.5 block text-sm font-medium text-slate-700">
            Patient ID / Code
          </label>
          <input
            id="patient-id"
            type="text"
            value={patientId}
            onChange={(event) => setPatientId(event.target.value)}
            placeholder="Enter ID or code"
            className="input-field"
          />
        </div>
        <button type="submit" className="btn-primary">
          <Search size={14} />
          Search
        </button>
      </form>

      {error && <div className="panel px-5 py-4 text-sm text-red-600">{error}</div>}

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Prescription Items</h2>
            <p className="mt-1 text-xs text-slate-500">Medicines are flattened into rows for quicker review.</p>
          </div>
          <span className="text-xs text-slate-500">{rows.length} records</span>
        </div>

        {loading ? (
          <div className="py-10"><LoadingSpinner /></div>
        ) : rows.length > 0 ? (
          <Table
            rows={rows}
            columns={[
              { key: 'patientName', header: 'Patient', className: 'font-medium text-slate-900' },
              { key: 'doctorName', header: 'Doctor', render: (row) => row.doctorName || '-' },
              { key: 'createdAt', header: 'Date', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '-' },
              { key: 'medicineName', header: 'Medicine', className: 'font-medium text-slate-900' },
              { key: 'dosage', header: 'Dosage' },
              { key: 'frequency', header: 'Frequency' },
              { key: 'duration', header: 'Duration' },
            ]}
          />
        ) : (
          <EmptyState title="No prescriptions loaded" message="Search a patient ID or code to view prescription records." />
        )}
      </div>

      {/* Lab Test Request Modal (Doctor/Surgeon) */}
      <Modal
        isOpen={labModal}
        onClose={() => { setLabModal(false); setSelectedTests([]); setLabTestSearch(''); }}
        title="Request Lab Tests"
        size="lg"
        footer={
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">{selectedTests.length} test(s) selected</span>
            <div className="flex gap-2">
              <button className="btn-secondary text-sm" onClick={() => { setLabModal(false); setSelectedTests([]); }}>Cancel</button>
              <button className="btn-primary text-sm" onClick={handleRequestLabTests} disabled={labLoading}>
                {labLoading ? 'Requesting...' : 'Request Tests'}
              </button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Patient ID *</label>
            <input
              type="number"
              min="1"
              value={labPatientId}
              onChange={e => setLabPatientId(e.target.value)}
              className="input-field"
              placeholder="Enter Patient ID"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Search Tests</label>
            <input
              type="text"
              value={labTestSearch}
              onChange={e => setLabTestSearch(e.target.value)}
              className="input-field"
              placeholder="Filter tests..."
            />
          </div>

          {/* Selected tests */}
          {selectedTests.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedTests.map(t => (
                <span key={t} className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-md">
                  {t}
                  <button onClick={() => toggleTest(t)} className="hover:text-blue-900 ml-0.5">&times;</button>
                </span>
              ))}
            </div>
          )}

          {/* Available tests */}
          <div className="max-h-60 overflow-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
            {filteredLabTests.map(test => {
              const isSelected = selectedTests.includes(test)
              return (
                <label
                  key={test}
                  className={`flex items-center gap-3 px-3.5 py-2.5 cursor-pointer transition-colors text-sm ${
                    isSelected ? 'bg-blue-50 text-blue-800' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleTest(test)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  {test}
                </label>
              )
            })}
            {filteredLabTests.length === 0 && (
              <p className="text-center text-slate-400 py-4 text-sm">No tests match your search</p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  )
}

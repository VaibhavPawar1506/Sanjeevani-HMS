import { useEffect, useState, useMemo } from 'react'
import { labAPI } from '@/api/lab'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { FilterBar } from '@/components/common/FilterBar'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Modal } from '@/components/common/Modal'
import toast from 'react-hot-toast'

export const LabTechnicianDashboard = () => {
  const [pendingTests, setPendingTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // Schedule modal
  const [scheduleModal, setScheduleModal] = useState({ open: false, test: null })
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduleLoading, setScheduleLoading] = useState(false)

  // Upload report modal
  const [uploadModal, setUploadModal] = useState({ open: false, test: null })
  const [uploadForm, setUploadForm] = useState({ resultSummary: '', fileUrl: '' })
  const [uploadLoading, setUploadLoading] = useState(false)

  const fetchPending = async () => {
    try {
      setLoading(true)
      const res = await labAPI.getPending()
      setPendingTests(res?.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load pending tests')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPending() }, [])

  const handleSchedule = async () => {
    if (!scheduleModal.test || !scheduledDate) {
      toast.error('Please select a date and time')
      return
    }
    setScheduleLoading(true)
    try {
      await labAPI.scheduleTest(scheduleModal.test.id, scheduledDate)
      toast.success('Test scheduled successfully')
      setScheduleModal({ open: false, test: null })
      setScheduledDate('')
      fetchPending()
    } catch (err) {
      toast.error(err.message || 'Failed to schedule test')
    } finally {
      setScheduleLoading(false)
    }
  }

  const handleCollect = async (id) => {
    try {
      await labAPI.collectSample(id)
      toast.success('Sample marked as collected')
      fetchPending()
    } catch (err) { toast.error(err.message || 'Failed') }
  }

  const handleUploadReport = async () => {
    if (!uploadModal.test || !uploadForm.resultSummary.trim()) {
      toast.error('Result summary is required')
      return
    }
    setUploadLoading(true)
    try {
      await labAPI.uploadReport(uploadModal.test.id, uploadForm.resultSummary, uploadForm.fileUrl || null)
      toast.success('PDF report created and sent to doctor and patient')
      setUploadModal({ open: false, test: null })
      setUploadForm({ resultSummary: '', fileUrl: '' })
      fetchPending()
    } catch (err) {
      toast.error(err.message || 'Failed to upload report')
    } finally {
      setUploadLoading(false)
    }
  }

  const filteredTests = useMemo(() => {
    return pendingTests.filter(t => {
      const matchSearch = t.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.testName?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchStatus = statusFilter ? t.status === statusFilter : true
      return matchSearch && matchStatus
    })
  }, [pendingTests, searchTerm, statusFilter])

  if (loading && pendingTests.length === 0) return <LoadingSpinner fullScreen />

  const getActions = (t) => {
    switch (t.status) {
      case 'REQUESTED':
        return (
          <button
            className="btn-primary py-1 px-2.5 text-xs"
            onClick={() => {
              setScheduleModal({ open: true, test: t })
              setScheduledDate('')
            }}
          >
            Accept & Schedule
          </button>
        )
      case 'SCHEDULED':
        return (
          <button className="btn-primary py-1 px-2.5 text-xs" onClick={() => handleCollect(t.id)}>
            Collect Sample
          </button>
        )
      case 'SAMPLE_COLLECTED':
        return (
          <button
            className="btn-primary py-1 px-2.5 text-xs"
            onClick={() => {
              setUploadModal({ open: true, test: t })
              setUploadForm({ resultSummary: '', fileUrl: '' })
            }}
          >
            Upload Report
          </button>
        )
      default:
        return <span className="text-slate-400 text-xs">—</span>
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lab Technician Dashboard"
        subtitle="Manage pending test requests"
        actions={<button onClick={fetchPending} className="btn-secondary text-xs">Refresh</button>}
      />
      
      {error && <div className="card text-red-600 text-sm">{error}</div>}
      
      <div className="panel">
        <div className="toolbar">
          <FilterBar 
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search patient or test..."
            filterOptions={[
              { label: 'All Statuses', value: '' },
              { label: 'Requested', value: 'REQUESTED' },
              { label: 'Scheduled', value: 'SCHEDULED' },
              { label: 'Sample Collected', value: 'SAMPLE_COLLECTED' }
            ]}
            currentFilter={statusFilter}
            onFilterChange={setStatusFilter}
          />
        </div>
        
        {filteredTests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr><th>Patient</th><th>Doctor</th><th>Lab</th><th>Test Name</th><th>Status</th><th>Scheduled</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filteredTests.map(t => (
                  <tr key={t.id}>
                    <td className="font-medium text-slate-900">{t.patientName}</td>
                    <td>{t.doctorName}</td>
                    <td>{t.labName || 'Hospital Lab'}</td>
                    <td>{t.testName}</td>
                    <td><StatusBadge status={t.status} /></td>
                    <td>{t.scheduledDate ? new Date(t.scheduledDate).toLocaleString() : <span className="text-slate-400">—</span>}</td>
                    <td>{getActions(t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-center text-slate-500 py-8 text-sm">No tests match your filters</p>}
      </div>

      {/* Schedule Modal */}
      <Modal
        isOpen={scheduleModal.open}
        onClose={() => setScheduleModal({ open: false, test: null })}
        title={`Schedule Test — ${scheduleModal.test?.testName || ''}`}
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-secondary text-sm" onClick={() => setScheduleModal({ open: false, test: null })}>Cancel</button>
            <button className="btn-primary text-sm" onClick={handleSchedule} disabled={scheduleLoading}>
              {scheduleLoading ? 'Scheduling...' : 'Schedule Test'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="text-xs text-slate-500 bg-slate-50 rounded-md p-3 space-y-1">
            <p><strong>Patient:</strong> {scheduleModal.test?.patientName}</p>
            <p><strong>Requested By:</strong> Dr. {scheduleModal.test?.doctorName}</p>
            <p><strong>Test:</strong> {scheduleModal.test?.testName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Scheduled Date & Time</label>
            <input
              type="datetime-local"
              value={scheduledDate}
              onChange={e => setScheduledDate(e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </Modal>

      {/* Upload Report Modal */}
      <Modal
        isOpen={uploadModal.open}
        onClose={() => setUploadModal({ open: false, test: null })}
        title={`Upload Report — ${uploadModal.test?.testName || ''}`}
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button className="btn-secondary text-sm" onClick={() => setUploadModal({ open: false, test: null })}>Cancel</button>
            <button className="btn-primary text-sm" onClick={handleUploadReport} disabled={uploadLoading}>
              {uploadLoading ? 'Creating PDF...' : 'Create PDF & Send'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="text-xs text-slate-500 bg-slate-50 rounded-md p-3 space-y-1">
            <p><strong>Patient:</strong> {uploadModal.test?.patientName}</p>
            <p><strong>Test:</strong> {uploadModal.test?.testName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Result Summary *</label>
            <textarea
              rows={4}
              value={uploadForm.resultSummary}
              onChange={e => setUploadForm(f => ({ ...f, resultSummary: e.target.value }))}
              className="input-field"
              placeholder="Enter the test result summary..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Report File URL (optional)</label>
            <input
              type="text"
              value={uploadForm.fileUrl}
              onChange={e => setUploadForm(f => ({ ...f, fileUrl: e.target.value }))}
              className="input-field"
              placeholder="Leave blank to auto-generate a PDF"
            />
            <p className="mt-1 text-xs text-slate-500">If this is blank, the system creates a PDF report from the result summary and sends it to the doctor and patient.</p>
          </div>
        </div>
      </Modal>
    </div>
  )
}

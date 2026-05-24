import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { labAPI } from '@/api/lab'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useAuthStore } from '@/store/authStore'
import { USER_ROLES } from '@/utils/constants'

export const LabReportsPage = () => {
  const { user } = useAuthStore()
  const [tests, setTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionId, setActionId] = useState(null)
  const [patientId, setPatientId] = useState('')
  const [hasSearched, setHasSearched] = useState(false)
  const isLabTechnician = user?.role === USER_ROLES.LAB_TECHNICIAN

  const fetchTests = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      setHasSearched(false)
      const res = isLabTechnician ? await labAPI.getPending() : { data: [] }
      setTests(res?.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load lab worklist')
    } finally {
      setLoading(false)
    }
  }, [isLabTechnician])

  useEffect(() => { fetchTests() }, [fetchTests])

  const searchPatientReports = async (event) => {
    event.preventDefault()
    if (!patientId.trim()) return
    try {
      setLoading(true)
      setError(null)
      setHasSearched(true)
      const res = await labAPI.getPatientReports(patientId.trim())
      setTests(res?.data || [])
    } catch (err) {
      if (err.response?.status === 404) {
        setTests([])
      } else {
        setError(err?.response?.data?.message || err.message || 'Failed to load patient lab reports')
      }
    } finally {
      setLoading(false)
    }
  }

  const collectSample = async (id) => {
    setActionId(id)
    try {
      await labAPI.collectSample(id)
      toast.success('Sample collected')
      fetchTests()
    } catch (err) {
      toast.error(err.message || 'Could not collect sample')
    } finally {
      setActionId(null)
    }
  }

  const uploadReport = async (id) => {
    const resultSummary = window.prompt('Enter report summary')
    if (!resultSummary) return
    setActionId(id)
    try {
      await labAPI.uploadReport(id, resultSummary)
      toast.success('Report uploaded')
      fetchTests()
    } catch (err) {
      toast.error(err.message || 'Could not upload report')
    } finally {
      setActionId(null)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />
  if (error) return <div className="card text-center text-red-600 py-8">{error}</div>

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lab Reports"
        subtitle={isLabTechnician ? 'Pending samples, in-progress tests, and report upload' : 'Review patient lab reports'}
        actions={
          isLabTechnician && (
            <button onClick={fetchTests} className="btn-secondary text-xs flex items-center gap-1.5">
              <RefreshCw size={14} />
              Refresh
            </button>
          )
        }
      />

      {!isLabTechnician && (
        <form onSubmit={searchPatientReports} className="card flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={patientId}
            onChange={(event) => setPatientId(event.target.value)}
            placeholder="Patient ID or code"
            className="input-field sm:max-w-48"
          />
          <button type="submit" className="btn-primary text-xs">Search Reports</button>
        </form>
      )}

      <div className="panel">
        {tests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr><th>Patient</th><th>Test</th><th>Doctor</th><th>Status</th><th>Requested</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {tests.map((test) => (
                  <tr key={test.id}>
                    <td className="font-medium text-slate-900">{test.patientName}</td>
                    <td>{test.testName}</td>
                    <td>{test.doctorName || '-'}</td>
                    <td><StatusBadge status={test.status} /></td>
                    <td>{test.requestedAt ? new Date(test.requestedAt).toLocaleString() : '-'}</td>
                    <td>
                      <div className="flex gap-2">
                        {isLabTechnician && test.status === 'REQUESTED' && (
                          <button className="btn-secondary py-1 px-2.5 text-xs" disabled={actionId === test.id} onClick={() => collectSample(test.id)}>Collect</button>
                        )}
                        {isLabTechnician && test.status !== 'COMPLETED' && (
                          <button className="btn-primary py-1 px-2.5 text-xs" disabled={actionId === test.id} onClick={() => uploadReport(test.id)}>Upload</button>
                        )}
                        {!isLabTechnician && <span className="text-xs text-slate-400">View only</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-8 text-center text-slate-500 text-sm">
            {isLabTechnician ? 'No pending lab tests' : hasSearched ? 'Lab report not available' : 'Search a patient to view lab reports'}
          </p>
        )}
      </div>
    </div>
  )
}

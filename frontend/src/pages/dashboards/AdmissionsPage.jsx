import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { admissionAPI } from '@/api/admission'
import { criticalCareAPI } from '@/api/criticalCare'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

export const AdmissionsPage = () => {
  const [admissions, setAdmissions] = useState([])
  const [pendingRequests, setPendingRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dischargingId, setDischargingId] = useState(null)

  const fetchQueueData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [admRes, reqRes] = await Promise.all([
        admissionAPI.getActive(),
        criticalCareAPI.getPending()
      ])
      setAdmissions(admRes?.data || [])
      setPendingRequests(reqRes?.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchQueueData() }, [])

  const discharge = async (id) => {
    setDischargingId(id)
    try {
      await admissionAPI.discharge(id)
      toast.success('Patient discharged')
      fetchQueueData()
    } catch (err) {
      toast.error(err.message || 'Discharge failed')
    } finally {
      setDischargingId(null)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />
  if (error) return <div className="card text-center text-red-600 py-8">{error}</div>

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admissions & Referrals"
        subtitle="Manage inpatient admissions and urgent doctor referrals"
        actions={
          <button onClick={fetchQueueData} className="btn-secondary text-xs flex items-center gap-1.5">
            <RefreshCw size={14} />
            Refresh
          </button>
        }
      />

      {/* ========== PENDING DOCTOR REFERRALS (ADMISSION REQUESTS) ========== */}
      <div className="panel border-l-4 border-l-amber-500">
        <div className="panel-header">
          <h3 className="font-bold text-slate-800">Pending Doctor Referrals (Urgent)</h3>
          <span className="ml-auto text-xs font-medium bg-amber-100 text-amber-800 px-2 py-1 rounded-full">
            {pendingRequests.length} Request{pendingRequests.length !== 1 ? 's' : ''}
          </span>
        </div>
        
        {pendingRequests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Urgency</th>
                  <th>Care Type</th>
                  <th>Doctor</th>
                  <th>Requested At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingRequests.map(req => (
                  <tr key={req.id}>
                    <td>
                      <div className="font-semibold text-slate-900">{req.patient?.user?.fullName}</div>
                      <div className="text-xs text-slate-500">{req.patient?.patientCode}</div>
                    </td>
                    <td>
                      <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        req.urgencyLevel === 'CODE_RED' ? 'bg-red-500 text-white animate-pulse' : 
                        req.urgencyLevel === 'URGENT' ? 'bg-orange-500 text-white' : 'bg-blue-500 text-white'
                      }`}>
                        {req.urgencyLevel}
                      </span>
                    </td>
                    <td>
                      <span className="text-sm font-medium text-slate-700">{req.careType}</span>
                    </td>
                    <td>Dr. {req.requestingDoctor?.fullName}</td>
                    <td className="text-xs text-slate-500">{new Date(req.createdAt).toLocaleString()}</td>
                    <td>
                      <button className="btn-primary py-1 px-3 text-xs">Process Admission</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-6 text-center text-slate-400 text-sm italic">No pending urgent referrals</p>
        )}
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3 className="font-bold text-slate-800">Active Inpatient Admissions</h3>
        </div>
        {admissions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr><th>Patient</th><th>Ward</th><th>Bed</th><th>Admitted</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {admissions.map((admission) => (
                  <tr key={admission.id}>
                    <td className="font-medium text-slate-900">{admission.patientName}</td>
                    <td>{admission.wardName || '-'}</td>
                    <td>{admission.bedNumber || '-'}</td>
                    <td>{admission.admissionDate ? new Date(admission.admissionDate).toLocaleString() : '-'}</td>
                    <td><StatusBadge status={admission.status} /></td>
                    <td>
                      <button
                        onClick={() => discharge(admission.id)}
                        disabled={dischargingId === admission.id}
                        className="btn-danger py-1 px-2.5 text-xs"
                      >
                        {dischargingId === admission.id ? 'Discharging...' : 'Discharge'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-8 text-center text-slate-500 text-sm">No active admissions</p>
        )}
      </div>
    </div>
  )
}

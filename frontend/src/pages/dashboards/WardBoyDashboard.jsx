import { useEffect, useState, useMemo } from 'react'
import { Search, BedDouble, AlertCircle } from 'lucide-react'
import { wardAPI } from '@/api/ward'
import { admissionAPI } from '@/api/admission'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHeader } from '@/components/common/PageHeader'
import { useDebounce } from '@/hooks/useDebounce'
import { Modal } from '@/components/common/Modal'
import { StatusBadge } from '@/components/common/StatusBadge'
import toast from 'react-hot-toast'

export const WardBoyDashboard = () => {
  const [admissions, setAdmissions] = useState([])
  const [wards, setWards] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebounce(searchQuery, 300)

  // Bed assignment modal state
  const [assignModal, setAssignModal] = useState({ open: false, admission: null })
  const [selectedWard, setSelectedWard] = useState('')
  const [selectedBed, setSelectedBed] = useState('')
  const [assignLoading, setAssignLoading] = useState(false)

  const fetchData = async () => {
    try {
      setLoading(true)
      const [admRes, wardRes] = await Promise.all([
        debouncedSearch
          ? admissionAPI.search(debouncedSearch, 'PENDING_BED_ASSIGNMENT')
          : admissionAPI.getPending(),
        wardAPI.getAll()
      ])
      setAdmissions(admRes?.data || [])
      setWards(wardRes?.data || [])
    } catch (err) {
      toast.error(err.message || 'Failed to fetch dashboard data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [debouncedSearch])

  const handleAssignBed = async () => {
    if (!selectedBed) {
      toast.error('Please select an available bed')
      return
    }
    setAssignLoading(true)
    try {
      await admissionAPI.assignBed(assignModal.admission.id, selectedBed)
      toast.success('Bed assigned successfully')
      setAssignModal({ open: false, admission: null })
      setSelectedWard('')
      setSelectedBed('')
      fetchData()
    } catch (err) {
      toast.error(err.message || 'Failed to assign bed')
    } finally {
      setAssignLoading(false)
    }
  }

  // Derive available beds for the selected ward
  const availableBeds = useMemo(() => {
    if (!selectedWard) return []
    const ward = wards.find(w => w.id === Number(selectedWard))
    if (!ward) return []
    return (ward.beds || []).filter(b => b.status === 'AVAILABLE')
  }, [selectedWard, wards])

  if (loading && !admissions.length && !wards.length) return <LoadingSpinner fullScreen />

  const totalBeds = wards.reduce((s, w) => s + (w.totalBeds || 0), 0)
  const availBeds = wards.reduce((s, w) => s + (w.availableBeds || 0), 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ward Boy Dashboard"
        subtitle="Manage bed assignments and ward availability"
        actions={
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search patient..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-9 py-1.5 min-w-[250px]"
              />
            </div>
            <button onClick={fetchData} className="btn-secondary py-1.5 text-xs">Refresh</button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Admissions Table */}
        <div className="lg:col-span-2 space-y-6">
          <div className="panel">
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">Pending Bed Assignments</h2>
                {admissions.length > 0 && (
                  <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">
                    {admissions.length}
                  </span>
                )}
              </div>
            </div>
            
            {admissions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr><th>Patient</th><th>Doctor</th><th>Reason</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {admissions.map(adm => (
                      <tr key={adm.id}>
                        <td className="font-medium text-slate-900">{adm.patientName}</td>
                        <td className="text-slate-500">Dr. {adm.doctorName}</td>
                        <td className="max-w-[200px] truncate" title={adm.reason}>{adm.reason}</td>
                        <td><StatusBadge status={adm.status} /></td>
                        <td>
                          <button
                            className="btn-primary py-1 px-3 text-xs flex items-center gap-1.5"
                            onClick={() => setAssignModal({ open: true, admission: adm })}
                          >
                            <BedDouble className="w-3.5 h-3.5" /> Assign
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <AlertCircle className="w-12 h-12 mb-3 text-slate-300" />
                <p className="text-sm">No pending bed assignments</p>
                {searchQuery && <p className="text-xs mt-1">Try clearing your search</p>}
              </div>
            )}
          </div>
        </div>

        {/* Wards Overview Sidebar */}
        <div className="space-y-6">
          <div className="card bg-primary-600 text-white border-none">
            <h3 className="text-primary-100 text-sm font-medium mb-1">Total Capacity</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{availBeds}</span>
              <span className="text-primary-200 text-sm">/ {totalBeds} available beds</span>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-900">Ward Overview</h2>
            </div>
            <div className="p-2">
              {wards.length > 0 ? wards.map(w => (
                <div key={w.id} className="flex items-center justify-between p-2 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Ward {w.wardNumber}</p>
                    <p className="text-xs text-slate-500">{w.wardType}</p>
                  </div>
                  <div className={`text-sm font-semibold ${w.availableBeds > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {w.availableBeds} <span className="text-xs font-normal text-slate-400">/ {w.totalBeds}</span>
                  </div>
                </div>
              )) : (
                <p className="text-center text-xs text-slate-500 py-4">No wards data</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bed Assignment Modal */}
      <Modal
        isOpen={assignModal.open}
        onClose={() => {
          setAssignModal({ open: false, admission: null })
          setSelectedWard('')
          setSelectedBed('')
        }}
        title="Assign Bed to Patient"
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="btn-secondary text-sm"
              onClick={() => {
                setAssignModal({ open: false, admission: null })
                setSelectedWard('')
                setSelectedBed('')
              }}
            >
              Cancel
            </button>
            <button
              className="btn-primary text-sm"
              onClick={handleAssignBed}
              disabled={assignLoading || !selectedBed}
            >
              {assignLoading ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
            <p className="text-sm text-slate-500">Patient</p>
            <p className="font-semibold text-slate-900">{assignModal.admission?.patientName}</p>
            <p className="text-xs text-slate-500 mt-1">Recommended by: Dr. {assignModal.admission?.doctorName}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Select Ward</label>
            <select
              value={selectedWard}
              onChange={(e) => {
                setSelectedWard(e.target.value)
                setSelectedBed('')
              }}
              className="input-field"
            >
              <option value="">-- Select Ward --</option>
              {wards.map(w => (
                <option key={w.id} value={w.id} disabled={w.availableBeds === 0}>
                  Ward {w.wardNumber} ({w.wardType}) - {w.availableBeds} beds free
                </option>
              ))}
            </select>
          </div>

          {selectedWard && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Select Bed</label>
              <select
                value={selectedBed}
                onChange={(e) => setSelectedBed(e.target.value)}
                className="input-field"
              >
                <option value="">-- Select Bed --</option>
                {availableBeds.map(b => (
                  <option key={b.id} value={b.id}>
                    Bed {b.bedNumber}
                  </option>
                ))}
              </select>
              {availableBeds.length === 0 && (
                <p className="text-xs text-red-500 mt-1">No beds available in this ward.</p>
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}

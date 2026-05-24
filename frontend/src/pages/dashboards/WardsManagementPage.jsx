import { useEffect, useMemo, useState } from 'react'
import { Bed, Building2, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { wardAPI } from '@/api/ward'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/dashboard/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { FilterBar } from '@/components/common/FilterBar'
import { Table } from '@/components/ui/Table'
import { BED_STATUS, USER_ROLES } from '@/utils/constants'
import { useAuthStore } from '@/store/authStore'

export const WardsManagementPage = () => {
  const { user } = useAuthStore()
  const [wards, setWards] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updatingBed, setUpdatingBed] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const fetchWards = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await wardAPI.getAll()
      setWards(res?.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load wards')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchWards() }, [])

  const beds = useMemo(() => {
    return wards.flatMap((ward) => (ward.beds || []).map((bed) => ({
      ...bed,
      wardId: ward.id,
      wardName: ward.name || `Ward ${ward.wardNumber || ward.id}`,
      wardType: ward.type || ward.wardType,
      floor: ward.floor,
      availableBeds: ward.availableBeds,
    })))
  }, [wards])

  const filteredBeds = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return beds.filter((bed) => {
      const matchesStatus = statusFilter ? bed.status === statusFilter : true
      const matchesSearch = term
        ? `${bed.wardName} ${bed.wardType} ${bed.bedNumber}`.toLowerCase().includes(term)
        : true
      return matchesStatus && matchesSearch
    })
  }, [beds, searchTerm, statusFilter])

  const totals = useMemo(() => ({
    wards: wards.length,
    beds: beds.length,
    available: beds.filter((bed) => bed.status === BED_STATUS.AVAILABLE).length,
    occupied: beds.filter((bed) => bed.status === BED_STATUS.OCCUPIED).length,
  }), [wards, beds])

  const updateBedStatus = async (bedId, status) => {
    setUpdatingBed(bedId)
    try {
      await wardAPI.updateBedStatus(bedId, status)
      toast.success('Bed status updated')
      fetchWards()
    } catch (err) {
      toast.error(err.message || 'Could not update bed')
    } finally {
      setUpdatingBed(null)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />
  if (error) return <div className="panel px-5 py-8 text-center text-red-600">{error}</div>

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wards"
        subtitle="Track ward capacity, bed availability, and maintenance status"
        actions={
          <button onClick={fetchWards} className="btn-secondary">
            <RefreshCw size={14} />
            Refresh
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Building2} title="Wards" value={totals.wards} color="primary" />
        <StatCard icon={Bed} title="Total Beds" value={totals.beds} color="blue" />
        <StatCard icon={Bed} title="Available" value={totals.available} color="green" />
        <StatCard icon={Bed} title="Occupied" value={totals.occupied} color="danger" />
      </div>

      <div className="panel">
        <div className="toolbar">
          <FilterBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search ward or bed..."
            filterOptions={[
              { label: 'All Bed Statuses', value: '' },
              ...Object.values(BED_STATUS).map((status) => ({ label: status.replace(/_/g, ' '), value: status })),
            ]}
            currentFilter={statusFilter}
            onFilterChange={setStatusFilter}
          />
        </div>

        {filteredBeds.length > 0 ? (
          <Table
            rows={filteredBeds}
            getRowKey={(bed) => bed.id}
            columns={[
              { key: 'wardName', header: 'Ward', className: 'font-medium text-slate-900' },
              { key: 'wardType', header: 'Type', render: (bed) => bed.wardType || '-' },
              { key: 'floor', header: 'Floor', render: (bed) => bed.floor || '-' },
              { key: 'bedNumber', header: 'Bed', render: (bed) => `Bed ${bed.bedNumber}` },
              { key: 'status', header: 'Status', render: (bed) => <StatusBadge status={bed.status} /> },
              {
                key: 'change',
                header: 'Change Status',
                render: (bed) => {
                  const canEdit = user?.role === USER_ROLES.NURSE || user?.role === USER_ROLES.WARD_BOY
                  
                  if (!canEdit) return <span className="text-xs text-slate-400">View only</span>
                  
                  return (
                    <select
                      value={bed.status}
                      disabled={updatingBed === bed.id}
                      onChange={(e) => updateBedStatus(bed.id, e.target.value)}
                      className="input-field h-8 w-auto text-xs"
                    >
                      {Object.values(BED_STATUS).map((status) => (
                        <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  )
                },
              },
            ]}
          />
        ) : (
          <EmptyState title="No beds found" message="Try changing the ward search or bed status filter." />
        )}
      </div>
    </div>
  )
}

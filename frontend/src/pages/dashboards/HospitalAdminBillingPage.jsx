import { useEffect, useMemo, useState } from 'react'
import { CreditCard } from 'lucide-react'
import toast from 'react-hot-toast'
import { billingAPI } from '@/api/billing'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/dashboard/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { FilterBar } from '@/components/common/FilterBar'
import { Pagination } from '@/components/common/Pagination'
import { Table } from '@/components/ui/Table'
import { useAuthStore } from '@/store/authStore'
import { USER_ROLES } from '@/utils/constants'

const PAGE_SIZE = 10

export const HospitalAdminBillingPage = () => {
  const { user } = useAuthStore()
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(0)
  const [payingId, setPayingId] = useState(null)
  const isAdmin = user?.role === USER_ROLES.ADMIN

  const fetchBills = async () => {
    try {
      setLoading(true)
      const res = await billingAPI.getAll()
      setBills(res?.data || [])
    } catch (err) {
      setError(err.message || 'Failed to load bills')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBills() }, [])

  const handlePay = async (id) => {
    setPayingId(id)
    try {
      await billingAPI.pay(id, { paymentMethod: 'CASH' })
      toast.success('Bill marked as paid')
      fetchBills()
    } catch (err) {
      toast.error(err.message || 'Payment failed')
    } finally {
      setPayingId(null)
    }
  }

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return bills.filter((bill) => {
      const matchesStatus = filter ? bill.status === filter : true
      const matchesSearch = term ? `${bill.patientName} ${bill.id}`.toLowerCase().includes(term) : true
      return matchesStatus && matchesSearch
    })
  }, [bills, filter, searchTerm])

  const pagedBills = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE)
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)

  const pendingCount = bills.filter((b) => b.status === 'PENDING').length
  const totalRevenue = bills
    .filter((b) => b.status === 'PAID')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0)

  if (loading) return <LoadingSpinner fullScreen />
  if (error) return <div className="panel px-5 py-8 text-center text-red-600">{error}</div>

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing"
        subtitle={isAdmin ? 'View patient billing records' : 'Generate, track, and collect payments'}
        actions={<button onClick={fetchBills} className="btn-secondary">Refresh</button>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={CreditCard} title="Total Bills" value={bills.length} color="primary" />
        <StatCard icon={CreditCard} title="Pending" value={pendingCount} color="warning" />
        <StatCard icon={CreditCard} title="Revenue" value={`Rs ${totalRevenue.toLocaleString('en-IN')}`} color="green" />
      </div>

      <div className="panel">
        <div className="toolbar">
          <FilterBar
            searchTerm={searchTerm}
            onSearchChange={(value) => { setSearchTerm(value); setPage(0) }}
            searchPlaceholder="Search patient or bill..."
            filterOptions={[
              { label: 'All Statuses', value: '' },
              { label: 'Pending', value: 'PENDING' },
              { label: 'Paid', value: 'PAID' },
            ]}
            currentFilter={filter}
            onFilterChange={(value) => { setFilter(value); setPage(0) }}
          />
        </div>

        <Table
          rows={pagedBills}
          columns={[
            { key: 'patientName', header: 'Patient', className: 'font-medium text-slate-900' },
            { key: 'consultationFee', header: 'Consultation', render: (b) => `Rs ${b.consultationFee || 0}` },
            { key: 'labCharges', header: 'Lab', render: (b) => `Rs ${b.labCharges || 0}` },
            { key: 'medicineCharges', header: 'Medicine', render: (b) => `Rs ${b.medicineCharges || 0}` },
            { key: 'roomCharges', header: 'Room', render: (b) => `Rs ${b.roomCharges || 0}` },
            { key: 'totalAmount', header: 'Total', className: 'font-semibold text-slate-900', render: (b) => `Rs ${b.totalAmount || 0}` },
            { key: 'status', header: 'Status', render: (b) => <StatusBadge status={b.status} /> },
            {
              key: 'actions',
              header: 'Actions',
              render: (b) => !isAdmin && b.status === 'PENDING' ? (
                <button className="btn-primary h-8 px-2.5 text-xs" onClick={() => handlePay(b.id)} disabled={payingId === b.id}>
                  {payingId === b.id ? 'Processing...' : 'Mark Paid'}
                </button>
              ) : <span className="text-xs text-slate-400">-</span>,
            },
          ]}
          emptyTitle="No bills found"
          emptyMessage="Try changing the status filter or search term."
        />

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </div>
  )
}

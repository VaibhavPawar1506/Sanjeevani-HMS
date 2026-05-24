import { useEffect, useState } from 'react'
import { Calendar, CreditCard, Stethoscope, Users, Bed, Activity } from 'lucide-react'
import { adminAPI } from '@/api/admin'
import { appointmentAPI } from '@/api/appointment'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/dashboard/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { Table } from '@/components/ui/Table'

export const HospitalAdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [recentAppointments, setRecentAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [statsRes, apptRes] = await Promise.all([
          adminAPI.getDashboardStats(),
          appointmentAPI.filter({ page: 0, size: 5 }),
        ])
        setStats(statsRes?.data)
        setRecentAppointments(apptRes?.data?.content || [])
      } catch (err) {
        setError(err.message || 'Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <LoadingSpinner fullScreen />
  if (error) return <div className="panel px-5 py-8 text-center text-red-600">{error}</div>

  const totalBeds = Number(stats?.totalBeds ?? 0)
  const availableBeds = Number(stats?.availableBeds ?? 0)
  const occupiedBeds = Math.max(totalBeds - availableBeds, 0)
  const bedOccupancy = totalBeds > 0
    ? Math.min(Math.round((occupiedBeds / totalBeds) * 100), 100)
    : 0

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="Hospital operations overview" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Stethoscope} title="Total Doctors" value={stats?.totalDoctors ?? 0} detail={`${stats?.todayAppointments ?? 0} appointments today`} color="primary" />
        <StatCard icon={Calendar} title="Appointments" value={stats?.totalAppointments ?? 0} detail={`${stats?.pendingAppointments ?? 0} pending`} color="green" />
        <StatCard icon={Users} title="Patients" value={stats?.totalPatients ?? 0} detail={`${stats?.activeAdmissions ?? 0} admitted`} color="cyan" />
        <StatCard icon={CreditCard} title="Revenue" value={`Rs ${(stats?.totalRevenue ?? 0).toLocaleString('en-IN')}`} detail={`Rs ${(stats?.todayRevenue ?? 0).toLocaleString('en-IN')} today`} color="orange" />
      </div>

      <div className="panel p-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-3">
              <div className="rounded-md bg-blue-50 p-2 text-blue-700"><Bed className="h-4 w-4" /></div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Bed Occupancy</h2>
                <p className="text-xs text-slate-500">{occupiedBeds} of {totalBeds} beds occupied</p>
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-700 transition-all duration-500"
                style={{ width: `${bedOccupancy}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs font-medium text-slate-600">
              <span>{availableBeds} available</span>
              <span>{bedOccupancy}% occupied</span>
            </div>
          </div>

          <div className="min-w-0 border-t border-slate-100 pt-4 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
            <div className="mb-3 flex items-center gap-3">
              <div className="rounded-md bg-slate-100 p-2 text-slate-700"><Activity className="h-4 w-4" /></div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Admission Snapshot</h2>
                <p className="text-xs text-slate-500">{stats?.activeAdmissions ?? 0} patients admitted</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-xs text-slate-500">Today</dt>
                <dd className="text-xl font-semibold text-slate-900">{stats?.todayAppointments ?? 0}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Pending</dt>
                <dd className="text-xl font-semibold text-slate-900">{stats?.pendingAppointments ?? 0}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2 className="text-sm font-semibold text-slate-900">Recent Appointments</h2>
        </div>
        {recentAppointments.length > 0 ? (
          <Table
            rows={recentAppointments}
            columns={[
              { key: 'patientName', header: 'Patient', className: 'font-medium text-slate-900' },
              { key: 'doctorName', header: 'Doctor' },
              { key: 'appointmentDateTime', header: 'Date & Time', render: (appt) => new Date(appt.appointmentDateTime).toLocaleString() },
              { key: 'status', header: 'Status', render: (appt) => <StatusBadge status={appt.status} /> },
              { key: 'priority', header: 'Priority', render: (appt) => <StatusBadge status={appt.priority} /> },
            ]}
          />
        ) : (
          <EmptyState title="No recent appointments" message="New appointments will appear here as they are booked." />
        )}
      </div>
    </div>
  )
}

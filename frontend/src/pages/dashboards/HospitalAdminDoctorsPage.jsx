import { useEffect, useState } from 'react'
import { doctorAPI } from '@/api/doctor'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'

export const HospitalAdminDoctorsPage = () => {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true)
        const res = await doctorAPI.getAll(page, 10)
        setDoctors(res?.data?.content || [])
        setTotalPages(res?.data?.totalPages || 0)
      } catch (err) {
        setError(err.message || 'Failed to load doctors')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [page])

  if (loading && page === 0) return <LoadingSpinner fullScreen />
  if (error) return <div className="card text-red-600 text-center py-8">{error}</div>

  return (
    <div className="space-y-6">
      <PageHeader title="Doctors" subtitle="All registered doctors and their availability" />

      <div className="panel">
        {doctors.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr><th>Name</th><th>Specialization</th><th>Qualification</th><th>Experience</th><th>Fee (₹)</th><th>Available</th></tr>
                </thead>
                <tbody>
                  {doctors.map((d) => (
                    <tr key={d.id}>
                      <td className="font-medium text-slate-900">{d.fullName}</td>
                      <td>{d.specialization || '—'}</td>
                      <td>{d.qualification || '—'}</td>
                      <td>{d.experienceYears != null ? `${d.experienceYears} yrs` : '—'}</td>
                      <td>{d.consultationFee != null ? `₹${d.consultationFee}` : '—'}</td>
                      <td className="text-slate-500">{d.availableFrom && d.availableTo ? `${d.availableFrom} – ${d.availableTo}` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        ) : (
          <p className="text-center text-slate-500 py-8 text-sm">No doctors found</p>
        )}
      </div>
    </div>
  )
}

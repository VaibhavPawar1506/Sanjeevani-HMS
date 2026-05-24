import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { ProtectedRoute, PublicRoute } from '@/layouts/ProtectedRoute'
import { useAuthStore } from '@/store/authStore'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

// Auth Pages (Eagerly loaded for faster login)
import { Login } from '@/pages/auth/Login'
import { DashboardLayout } from '@/layouts/DashboardLayout'

// Dashboards (Lazily loaded)
const DoctorDashboard = lazy(() => import('@/pages/dashboards/DoctorDashboard').then(m => ({ default: m.DoctorDashboard })))
const HospitalAdminDashboard = lazy(() => import('@/pages/dashboards/HospitalAdminDashboard').then(m => ({ default: m.HospitalAdminDashboard })))
const ReceptionistDashboard = lazy(() => import('@/pages/dashboards/ReceptionistDashboard').then(m => ({ default: m.ReceptionistDashboard })))
const QueueManagementPage = lazy(() => import('@/pages/dashboards/QueueManagementPage').then(m => ({ default: m.QueueManagementPage })))
const NurseDashboard = lazy(() => import('@/pages/dashboards/NurseDashboard').then(m => ({ default: m.NurseDashboard })))
const WardBoyDashboard = lazy(() => import('@/pages/dashboards/WardBoyDashboard').then(m => ({ default: m.WardBoyDashboard })))
const LabTechnicianDashboard = lazy(() => import('@/pages/dashboards/LabTechnicianDashboard').then(m => ({ default: m.LabTechnicianDashboard })))
const PharmacistDashboard = lazy(() => import('@/pages/dashboards/PharmacistDashboard').then(m => ({ default: m.PharmacistDashboard })))

// Sub-pages (Lazily loaded)
const HospitalAdminStaffPage = lazy(() => import('@/pages/dashboards/HospitalAdminStaffPage').then(m => ({ default: m.HospitalAdminStaffPage })))
const HospitalAdminPatientsPage = lazy(() => import('@/pages/dashboards/HospitalAdminPatientsPage').then(m => ({ default: m.HospitalAdminPatientsPage })))
const HospitalAdminAppointmentsPage = lazy(() => import('@/pages/dashboards/HospitalAdminAppointmentsPage').then(m => ({ default: m.HospitalAdminAppointmentsPage })))
const HospitalAdminBillingPage = lazy(() => import('@/pages/dashboards/HospitalAdminBillingPage').then(m => ({ default: m.HospitalAdminBillingPage })))
const PrescriptionsPage = lazy(() => import('@/pages/dashboards/PrescriptionsPage').then(m => ({ default: m.PrescriptionsPage })))
const WardsManagementPage = lazy(() => import('@/pages/dashboards/WardsManagementPage').then(m => ({ default: m.WardsManagementPage })))
const LabReportsPage = lazy(() => import('@/pages/dashboards/LabReportsPage').then(m => ({ default: m.LabReportsPage })))
const AdmissionsPage = lazy(() => import('@/pages/dashboards/AdmissionsPage').then(m => ({ default: m.AdmissionsPage })))
const SettingsPage = lazy(() => import('@/pages/dashboards/SettingsPage').then(m => ({ default: m.SettingsPage })))

const SuspenseWrapper = ({ children }) => (
  <Suspense fallback={<LoadingSpinner fullScreen />}>
    {children}
  </Suspense>
)

const RoleDashboard = () => {
  const { user } = useAuthStore()

  if (!user?.role) return <Navigate to="/login" replace />

  const role = user.role.toUpperCase();

  switch (role) {
    case 'ADMIN':
    case 'HOSPITAL_ADMIN': return <SuspenseWrapper><HospitalAdminDashboard /></SuspenseWrapper>
    case 'DOCTOR': 
    case 'SURGEON': return <SuspenseWrapper><DoctorDashboard /></SuspenseWrapper>
    case 'NURSE': return <SuspenseWrapper><NurseDashboard /></SuspenseWrapper>
    case 'WARD_BOY': return <SuspenseWrapper><WardBoyDashboard /></SuspenseWrapper>
    case 'LAB_TECHNICIAN': return <SuspenseWrapper><LabTechnicianDashboard /></SuspenseWrapper>
    case 'PHARMACIST': return <SuspenseWrapper><PharmacistDashboard /></SuspenseWrapper>
    case 'RECEPTIONIST': return <SuspenseWrapper><ReceptionistDashboard /></SuspenseWrapper>
    case 'PATIENT': 
      return <Navigate to="/unauthorized" replace />
    default: 
      return <Navigate to="/unauthorized" replace />
  }
}

// Error Pages
const Unauthorized = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">403</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">You do not have permission to access this page.</p>
      <a href="/login" className="btn-primary inline-flex items-center gap-2">
        Log Out & Try Again
      </a>
    </div>
  </div>
)

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Page not found.</p>
      <a href="/dashboard" className="btn-primary inline-block">Back to Home</a>
    </div>
  </div>
)

export const routes = createBrowserRouter([
  {
    path: '/login',
    element: <PublicRoute><Login /></PublicRoute>,
  },
  {
    path: '/dashboard',
    element: <ProtectedRoute><DashboardLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <RoleDashboard /> },
      { path: 'doctors', element: <Navigate to="/unauthorized" replace /> },
      { path: 'patients', element: <ProtectedRoute requiredRoles={['ADMIN', 'HOSPITAL_ADMIN', 'RECEPTIONIST', 'NURSE', 'DOCTOR', 'SURGEON']}><SuspenseWrapper><HospitalAdminPatientsPage /></SuspenseWrapper></ProtectedRoute> },
      { path: 'appointments', element: <ProtectedRoute requiredRoles={['RECEPTIONIST', 'NURSE', 'DOCTOR', 'SURGEON']}><SuspenseWrapper><HospitalAdminAppointmentsPage /></SuspenseWrapper></ProtectedRoute> },
      { path: 'queue', element: <ProtectedRoute requiredRoles={['NURSE']}><SuspenseWrapper><QueueManagementPage /></SuspenseWrapper></ProtectedRoute> },
      { path: 'prescriptions', element: <ProtectedRoute requiredRoles={['DOCTOR', 'SURGEON', 'PHARMACIST']}><SuspenseWrapper><PrescriptionsPage /></SuspenseWrapper></ProtectedRoute> },
      { path: 'billing', element: <ProtectedRoute requiredRoles={['ADMIN', 'HOSPITAL_ADMIN', 'RECEPTIONIST', 'PHARMACIST']}><SuspenseWrapper><HospitalAdminBillingPage /></SuspenseWrapper></ProtectedRoute> },
      { path: 'staff', element: <ProtectedRoute requiredRoles={['ADMIN', 'HOSPITAL_ADMIN']}><SuspenseWrapper><HospitalAdminStaffPage /></SuspenseWrapper></ProtectedRoute> },
      { path: 'wards', element: <ProtectedRoute requiredRoles={['NURSE', 'WARD_BOY']}><SuspenseWrapper><WardsManagementPage /></SuspenseWrapper></ProtectedRoute> },
      { path: 'lab-reports', element: <ProtectedRoute requiredRoles={['DOCTOR', 'SURGEON', 'NURSE', 'LAB_TECHNICIAN']}><SuspenseWrapper><LabReportsPage /></SuspenseWrapper></ProtectedRoute> },
      { path: 'admissions', element: <ProtectedRoute requiredRoles={['RECEPTIONIST', 'NURSE', 'DOCTOR', 'SURGEON', 'WARD_BOY']}><SuspenseWrapper><AdmissionsPage /></SuspenseWrapper></ProtectedRoute> },
      { path: 'settings', element: <ProtectedRoute requiredRoles={['ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'SURGEON', 'NURSE', 'RECEPTIONIST', 'LAB_TECHNICIAN', 'PHARMACIST', 'WARD_BOY']}><SuspenseWrapper><SettingsPage /></SuspenseWrapper></ProtectedRoute> },
    ],
  },
  { path: '/unauthorized', element: <Unauthorized /> },
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '*', element: <NotFound /> },
])

export default routes

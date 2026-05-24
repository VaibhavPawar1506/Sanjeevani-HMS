import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { EmergencyAlertBanner } from '@/components/dashboard/EmergencyAlertBanner'

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex h-screen text-slate-900 overflow-hidden relative">
      <EmergencyAlertBanner />
      {/* Background ambient gradient */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-200/30 via-blue-100/10 to-transparent -z-10" />
      
      {/* Sidebar container */}
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        <div className="p-4 pb-0 relative z-50">
          <div className="glass-card rounded-2xl relative z-50">
            <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          </div>
        </div>

        <main className="flex-1 overflow-auto p-4 custom-scrollbar">
          <div className="mx-auto w-full h-full max-w-[1440px] animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from '@/store/authStore'
import { routes } from '@/routes/routes'
import './index.css'

function App() {
  const { initAuth } = useAuthStore()

  useEffect(() => {
    // Initialize auth from localStorage on app load
    initAuth()
  }, [initAuth])

  return (
    <>
      <RouterProvider router={routes} future={{ v7_startTransition: true }} />
      <Toaster position="top-right" />
    </>
  )
}

export default App

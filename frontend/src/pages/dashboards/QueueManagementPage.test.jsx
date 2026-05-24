import { render } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { QueueManagementPage } from './QueueManagementPage'

// Mock dependencies
vi.mock('@/store/authStore', () => ({
  useAuthStore: () => ({ user: { role: 'ADMIN' }, token: 'fake-token' })
}))
vi.mock('@/api/queue', () => ({
  queueAPI: { getSession: vi.fn(), getSessionTokens: vi.fn() }
}))
vi.mock('@/api/doctor', () => ({
  doctorAPI: { getAll: vi.fn().mockResolvedValue({ data: { content: [] } }) }
}))
vi.mock('@/api/patient', () => ({
  patientAPI: { getAll: vi.fn().mockResolvedValue({ data: { content: [] } }) }
}))
vi.mock('@/api/realtime', () => ({
  connectRealtime: vi.fn()
}))

describe('QueueManagementPage', () => {
  it('renders without crashing', () => {
    // This will fail because Activity is not defined and fetchPatients is not defined
    expect(() => render(<QueueManagementPage />)).not.toThrow()
  })
})

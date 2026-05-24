/**
 * RoleGate Component — Complete Test Suite
 * Tests: role matching, null user, multiple roles, children rendering
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RoleGate } from '@/components/auth/RoleGate'

// Mock authStore
vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}))

import { useAuthStore } from '@/store/authStore'

describe('RoleGate Component', () => {
  // ── Allowed Role Tests ────────────────────────────────────────────────────────
  describe('Allowed Roles', () => {
    it('renders children when user role is in allowedRoles', () => {
      useAuthStore.mockReturnValue({ user: { role: 'ADMIN' } })
      render(
        <RoleGate allowedRoles={['ADMIN', 'HOSPITAL_ADMIN']}>
          <div>Admin Content</div>
        </RoleGate>
      )
      expect(screen.getByText('Admin Content')).toBeInTheDocument()
    })

    it('renders children for DOCTOR role', () => {
      useAuthStore.mockReturnValue({ user: { role: 'DOCTOR' } })
      render(
        <RoleGate allowedRoles={['DOCTOR', 'SURGEON']}>
          <div>Doctor Content</div>
        </RoleGate>
      )
      expect(screen.getByText('Doctor Content')).toBeInTheDocument()
    })

    it('renders children for NURSE role', () => {
      useAuthStore.mockReturnValue({ user: { role: 'NURSE' } })
      render(
        <RoleGate allowedRoles={['NURSE']}>
          <div>Nurse Content</div>
        </RoleGate>
      )
      expect(screen.getByText('Nurse Content')).toBeInTheDocument()
    })

    it('renders children when allowedRoles contains all roles', () => {
      useAuthStore.mockReturnValue({ user: { role: 'RECEPTIONIST' } })
      render(
        <RoleGate allowedRoles={['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'PATIENT']}>
          <div>Universal Content</div>
        </RoleGate>
      )
      expect(screen.getByText('Universal Content')).toBeInTheDocument()
    })
  })

  // ── Denied Role Tests ─────────────────────────────────────────────────────────
  describe('Denied Roles', () => {
    it('renders null when user role is NOT in allowedRoles', () => {
      useAuthStore.mockReturnValue({ user: { role: 'PATIENT' } })
      const { container } = render(
        <RoleGate allowedRoles={['ADMIN', 'DOCTOR']}>
          <div>Admin Only</div>
        </RoleGate>
      )
      expect(screen.queryByText('Admin Only')).not.toBeInTheDocument()
      expect(container.firstChild).toBeNull()
    })

    it('renders null for PATIENT when only ADMIN is allowed', () => {
      useAuthStore.mockReturnValue({ user: { role: 'PATIENT' } })
      const { container } = render(
        <RoleGate allowedRoles={['ADMIN']}>
          <div>Admin Only</div>
        </RoleGate>
      )
      expect(container.firstChild).toBeNull()
    })

    it('renders null for WARD_BOY when clinical roles are required', () => {
      useAuthStore.mockReturnValue({ user: { role: 'WARD_BOY' } })
      const { container } = render(
        <RoleGate allowedRoles={['DOCTOR', 'NURSE', 'SURGEON']}>
          <div>Clinical Only</div>
        </RoleGate>
      )
      expect(container.firstChild).toBeNull()
    })
  })

  // ── Null/Undefined User Tests ─────────────────────────────────────────────────
  describe('Null/Undefined User', () => {
    it('renders null when user is null', () => {
      useAuthStore.mockReturnValue({ user: null })
      const { container } = render(
        <RoleGate allowedRoles={['ADMIN']}>
          <div>Content</div>
        </RoleGate>
      )
      expect(container.firstChild).toBeNull()
    })

    it('renders null when user is undefined', () => {
      useAuthStore.mockReturnValue({ user: undefined })
      const { container } = render(
        <RoleGate allowedRoles={['ADMIN']}>
          <div>Content</div>
        </RoleGate>
      )
      expect(container.firstChild).toBeNull()
    })

    it('renders null when user has no role', () => {
      useAuthStore.mockReturnValue({ user: { id: 1, email: 'test@test.com' } })
      const { container } = render(
        <RoleGate allowedRoles={['ADMIN']}>
          <div>Content</div>
        </RoleGate>
      )
      expect(container.firstChild).toBeNull()
    })
  })

  // ── Children Tests ────────────────────────────────────────────────────────────
  describe('Children Rendering', () => {
    it('renders complex children', () => {
      useAuthStore.mockReturnValue({ user: { role: 'ADMIN' } })
      render(
        <RoleGate allowedRoles={['ADMIN']}>
          <div>
            <h1>Title</h1>
            <p>Paragraph</p>
            <button>Action</button>
          </div>
        </RoleGate>
      )
      expect(screen.getByText('Title')).toBeInTheDocument()
      expect(screen.getByText('Paragraph')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument()
    })

    it('renders multiple children', () => {
      useAuthStore.mockReturnValue({ user: { role: 'DOCTOR' } })
      render(
        <RoleGate allowedRoles={['DOCTOR']}>
          <span>Child 1</span>
          <span>Child 2</span>
        </RoleGate>
      )
      expect(screen.getByText('Child 1')).toBeInTheDocument()
      expect(screen.getByText('Child 2')).toBeInTheDocument()
    })
  })

  // ── All Roles Tests ───────────────────────────────────────────────────────────
  describe('All System Roles', () => {
    const allRoles = [
      'PATIENT', 'RECEPTIONIST', 'NURSE', 'WARD_BOY',
      'DOCTOR', 'SURGEON', 'LAB_TECHNICIAN', 'PHARMACIST',
      'ADMIN', 'HOSPITAL_ADMIN',
    ]

    allRoles.forEach((role) => {
      it(`correctly allows ${role} when in allowedRoles`, () => {
        useAuthStore.mockReturnValue({ user: { role } })
        render(
          <RoleGate allowedRoles={[role]}>
            <div>{role} Content</div>
          </RoleGate>
        )
        expect(screen.getByText(`${role} Content`)).toBeInTheDocument()
      })
    })
  })
})

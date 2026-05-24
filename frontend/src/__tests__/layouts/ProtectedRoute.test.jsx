/**
 * ProtectedRoute & PublicRoute — Complete Test Suite
 * Tests: authenticated/unauthenticated redirects, role-based access, children rendering
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { ProtectedRoute, PublicRoute } from '@/layouts/ProtectedRoute'

// ── Mocks ─────────────────────────────────────────────────────────────────────
vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}))

import { useAuthStore } from '@/store/authStore'

const renderWithRouter = (ui, { initialEntries = ['/'] } = {}) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/" element={ui} />
        <Route path="/login" element={<div>Login Page</div>} />
        <Route path="/dashboard" element={<div>Dashboard Page</div>} />
        <Route path="/unauthorized" element={<div>Unauthorized Page</div>} />
      </Routes>
    </MemoryRouter>
  )

describe('ProtectedRoute', () => {
  // ── Unauthenticated Tests ─────────────────────────────────────────────────────
  describe('Unauthenticated Access', () => {
    it('redirects to /login when no token', () => {
      useAuthStore.mockReturnValue({ user: null, token: null })
      renderWithRouter(
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      )
      expect(screen.getByText('Login Page')).toBeInTheDocument()
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('redirects to /login when token is empty string', () => {
      useAuthStore.mockReturnValue({ user: null, token: '' })
      renderWithRouter(
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      )
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('redirects to /login when user is null but token exists', () => {
      useAuthStore.mockReturnValue({ user: null, token: 'some-token' })
      renderWithRouter(
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      )
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })
  })

  // ── Authenticated Tests ───────────────────────────────────────────────────────
  describe('Authenticated Access', () => {
    it('renders children when authenticated', () => {
      useAuthStore.mockReturnValue({
        user: { id: 1, role: 'ADMIN' },
        token: 'valid-token',
      })
      renderWithRouter(
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      )
      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })

    it('renders children for any authenticated role when no requiredRoles', () => {
      const roles = ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'PATIENT']
      roles.forEach((role) => {
        useAuthStore.mockReturnValue({
          user: { id: 1, role },
          token: 'valid-token',
        })
        const { unmount } = renderWithRouter(
          <ProtectedRoute>
            <div>Content for {role}</div>
          </ProtectedRoute>
        )
        expect(screen.getByText(`Content for ${role}`)).toBeInTheDocument()
        unmount()
      })
    })
  })

  // ── Role-Based Access Tests ───────────────────────────────────────────────────
  describe('Role-Based Access', () => {
    it('renders children when user role is in requiredRoles', () => {
      useAuthStore.mockReturnValue({
        user: { id: 1, role: 'ADMIN' },
        token: 'valid-token',
      })
      renderWithRouter(
        <ProtectedRoute requiredRoles={['ADMIN', 'HOSPITAL_ADMIN']}>
          <div>Admin Content</div>
        </ProtectedRoute>
      )
      expect(screen.getByText('Admin Content')).toBeInTheDocument()
    })

    it('redirects to /unauthorized when role is not in requiredRoles', () => {
      useAuthStore.mockReturnValue({
        user: { id: 1, role: 'PATIENT' },
        token: 'valid-token',
      })
      renderWithRouter(
        <ProtectedRoute requiredRoles={['ADMIN', 'DOCTOR']}>
          <div>Admin Only</div>
        </ProtectedRoute>
      )
      expect(screen.getByText('Unauthorized Page')).toBeInTheDocument()
      expect(screen.queryByText('Admin Only')).not.toBeInTheDocument()
    })

    it('redirects NURSE to /unauthorized for ADMIN-only route', () => {
      useAuthStore.mockReturnValue({
        user: { id: 1, role: 'NURSE' },
        token: 'valid-token',
      })
      renderWithRouter(
        <ProtectedRoute requiredRoles={['ADMIN']}>
          <div>Admin Only</div>
        </ProtectedRoute>
      )
      expect(screen.getByText('Unauthorized Page')).toBeInTheDocument()
    })

    it('allows DOCTOR when requiredRoles includes DOCTOR and SURGEON', () => {
      useAuthStore.mockReturnValue({
        user: { id: 1, role: 'DOCTOR' },
        token: 'valid-token',
      })
      renderWithRouter(
        <ProtectedRoute requiredRoles={['DOCTOR', 'SURGEON']}>
          <div>Clinical Content</div>
        </ProtectedRoute>
      )
      expect(screen.getByText('Clinical Content')).toBeInTheDocument()
    })

    it('allows SURGEON when requiredRoles includes DOCTOR and SURGEON', () => {
      useAuthStore.mockReturnValue({
        user: { id: 1, role: 'SURGEON' },
        token: 'valid-token',
      })
      renderWithRouter(
        <ProtectedRoute requiredRoles={['DOCTOR', 'SURGEON']}>
          <div>Clinical Content</div>
        </ProtectedRoute>
      )
      expect(screen.getByText('Clinical Content')).toBeInTheDocument()
    })
  })

  // ── All Roles Tests ───────────────────────────────────────────────────────────
  describe('All System Roles', () => {
    const allRoles = [
      'ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'SURGEON',
      'NURSE', 'RECEPTIONIST', 'LAB_TECHNICIAN', 'PHARMACIST', 'WARD_BOY',
    ]

    allRoles.forEach((role) => {
      it(`allows ${role} when in requiredRoles`, () => {
        useAuthStore.mockReturnValue({
          user: { id: 1, role },
          token: 'valid-token',
        })
        const { unmount } = renderWithRouter(
          <ProtectedRoute requiredRoles={[role]}>
            <div>{role} Content</div>
          </ProtectedRoute>
        )
        expect(screen.getByText(`${role} Content`)).toBeInTheDocument()
        unmount()
      })
    })
  })
})

describe('PublicRoute', () => {
  // ── Unauthenticated Tests ─────────────────────────────────────────────────────
  describe('Unauthenticated Access', () => {
    it('renders children when not authenticated', () => {
      useAuthStore.mockReturnValue({ user: null, token: null })
      renderWithRouter(
        <PublicRoute>
          <div>Login Form</div>
        </PublicRoute>
      )
      expect(screen.getByText('Login Form')).toBeInTheDocument()
    })
  })

  // ── Authenticated Redirect Tests ──────────────────────────────────────────────
  describe('Authenticated Redirect', () => {
    it('redirects to /dashboard when already authenticated', () => {
      useAuthStore.mockReturnValue({
        user: { id: 1, role: 'ADMIN' },
        token: 'valid-token',
      })
      render(
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <div>Login Form</div>
                </PublicRoute>
              }
            />
            <Route path="/dashboard" element={<div>Dashboard Page</div>} />
          </Routes>
        </MemoryRouter>
      )
      expect(screen.getByText('Dashboard Page')).toBeInTheDocument()
      expect(screen.queryByText('Login Form')).not.toBeInTheDocument()
    })

    it('does not redirect when token is null', () => {
      useAuthStore.mockReturnValue({ user: null, token: null })
      render(
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <div>Login Form</div>
                </PublicRoute>
              }
            />
            <Route path="/dashboard" element={<div>Dashboard Page</div>} />
          </Routes>
        </MemoryRouter>
      )
      expect(screen.getByText('Login Form')).toBeInTheDocument()
    })
  })
})
